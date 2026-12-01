import "server-only";
import type { Payload } from "payload";
import { fillImages, htmlToLexical, htmlToText, absoluteUrl } from "./html-to-lexical";

/** The old WordPress newsroom being copied into the news section. */
export const WORDPRESS_SITE = "https://www.innosonvehicles.com";

/** Cloudinary's free plan rejects images over 10 MB. */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type WpTerm = { id: number; name: string; taxonomy: string };
type WpMedia = { source_url?: string; alt_text?: string; media_type?: string };
type WpPost = {
  id: number;
  slug: string;
  date_gmt: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: WpMedia[];
    "wp:term"?: WpTerm[][];
  };
};

export type ImportResult = {
  wordpressId: number;
  slug: string;
  title: string;
  status: "created" | "would-create" | "skipped-exists" | "error";
  images?: { uploaded: number; failed: string[] };
  categories?: string[];
  postId?: number | string;
  error?: string;
};

export type ImportPageResult = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  dryRun: boolean;
  results: ImportResult[];
};

/** "COMPANY NEWS" → "Company News"; fixes the old site's "INDUSRTY" typo. */
function categoryName(raw: string): string {
  const fixed = htmlToText(raw).replace(/indusrty/i, "Industry");
  return fixed.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "InnosonMotors-NewsImport/1.0" },
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPosts(page: number, perPage: number, slug?: string) {
  const filter = slug ? `slug=${encodeURIComponent(slug)}` : `per_page=${perPage}&page=${page}`;
  const url = `${WORDPRESS_SITE}/wp-json/wp/v2/posts?${filter}&orderby=date&order=desc&_embed=wp:featuredmedia,wp:term`;
  const res = await fetchWithTimeout(url, 30_000);
  if (!res.ok) {
    throw new Error(`WordPress returned ${res.status} for page ${page}`);
  }
  return {
    posts: (await res.json()) as WpPost[],
    total: Number(res.headers.get("X-WP-Total") ?? 0),
    totalPages: Number(res.headers.get("X-WP-TotalPages") ?? 0),
  };
}

/**
 * Media filename for an image URL. WordPress reuses names like "download.jpeg"
 * across months, so the upload year and month are kept in the name
 * (wp-content/uploads/2017/05/dicon.jpg → wp-2017-05-dicon.jpg).
 */
function fileNameFrom(url: string, contentType: string): string {
  const path = new URL(url).pathname;
  const month = path.match(/\/uploads\/(\d{4})\/(\d{2})\//);
  const last = decodeURIComponent(path.split("/").pop() || "image");
  const raw = month ? `wp-${month[1]}-${month[2]}-${last}` : last;
  const safe = raw.replace(/[^\w.-]+/g, "-").replace(/-+/g, "-");
  if (/\.[a-z0-9]{2,5}$/i.test(safe)) return safe;
  const ext = contentType.split("/")[1]?.split(";")[0] || "jpg";
  return `${safe}.${ext === "jpeg" ? "jpg" : ext}`;
}

/** Download an image from the old site and add it to the Media library. */
async function uploadImage(
  payload: Payload,
  src: string,
  alt: string,
  cache: Map<string, number | string>,
): Promise<number | string> {
  const cached = cache.get(src);
  if (cached !== undefined) return cached;

  // Reuse a copy uploaded by an earlier run instead of uploading it twice.
  const urlName = fileNameFrom(src, "");
  if (/\.[a-z0-9]{2,5}$/i.test(urlName)) {
    const existing = await payload.find({
      collection: "media",
      where: { filename: { equals: urlName } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    if (existing.docs[0]) {
      cache.set(src, existing.docs[0].id);
      return existing.docs[0].id;
    }
  }

  // The old site can be slow to send large photos.
  let res: Response;
  try {
    res = await fetchWithTimeout(src, 120_000);
  } catch (err) {
    throw new Error(`${(err as Error).name === "AbortError" ? "timed out" : (err as Error).message}: ${src}`);
  }
  if (!res.ok) throw new Error(`${res.status} ${src}`);
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) throw new Error(`not an image: ${src}`);
  const data = Buffer.from(await res.arrayBuffer());
  if (data.byteLength > MAX_IMAGE_BYTES) throw new Error(`over 10 MB: ${src}`);

  const media = await payload.create({
    collection: "media",
    data: { alt: alt.slice(0, 250) },
    file: {
      data,
      mimetype: contentType.split(";")[0],
      name: fileNameFrom(src, contentType),
      size: data.byteLength,
    },
    overrideAccess: true,
  });
  cache.set(src, media.id);
  return media.id;
}

async function tagIdsFor(payload: Payload, names: string[]): Promise<(number | string)[]> {
  const ids: (number | string)[] = [];
  for (const name of names) {
    const found = await payload.find({
      collection: "tags",
      where: { name: { equals: name } },
      limit: 1,
      overrideAccess: true,
    });
    if (found.docs[0]) {
      ids.push(found.docs[0].id);
    } else {
      const created = await payload.create({
        collection: "tags",
        data: { name } as never,
        overrideAccess: true,
      });
      ids.push(created.id);
    }
  }
  return ids;
}

async function importPost(
  payload: Payload,
  post: WpPost,
  dryRun: boolean,
  replaceDraft: boolean,
): Promise<ImportResult> {
  const title = htmlToText(post.title.rendered) || post.slug;
  const base: ImportResult = { wordpressId: post.id, slug: post.slug, title, status: "error" };

  const existing = await payload.find({
    collection: "blog-posts",
    where: { slug: { equals: post.slug } },
    limit: 1,
    draft: true,
    overrideAccess: true,
  });
  const found = existing.docs[0] as { id: number | string; _status?: string } | undefined;
  if (found) {
    // Only an unpublished draft may be replaced; published posts are never touched.
    if (!replaceDraft || found._status !== "draft") {
      return { ...base, status: "skipped-exists", postId: found.id };
    }
    if (!dryRun) {
      await payload.delete({ collection: "blog-posts", id: found.id, overrideAccess: true });
    }
  }

  const { state, images } = htmlToLexical(post.content.rendered, `${WORDPRESS_SITE}/`);
  const featured = post._embedded?.["wp:featuredmedia"]?.[0];
  const featuredSrc =
    featured?.source_url && featured.media_type !== "file"
      ? absoluteUrl(featured.source_url, `${WORDPRESS_SITE}/`)
      : null;
  const categories = (post._embedded?.["wp:term"] ?? [])
    .flat()
    .filter((term) => term.taxonomy === "category" && !/^uncategori[sz]ed$/i.test(term.name))
    .map((term) => categoryName(term.name));

  const excerpt = htmlToText(post.excerpt.rendered)
    .replace(/\s*(\[(…|&hellip;|\.\.\.)\]|Continue reading.*|Read More.*)$/i, "")
    .slice(0, 300);

  if (dryRun) {
    return {
      ...base,
      status: "would-create",
      categories,
      images: { uploaded: images.length + (featuredSrc ? 1 : 0), failed: [] },
    };
  }

  const cache = new Map<string, number | string>();
  const failed: string[] = [];

  let coverImage: number | string | undefined;
  if (featuredSrc) {
    try {
      coverImage = await uploadImage(payload, featuredSrc, featured?.alt_text || title, cache);
    } catch (err) {
      failed.push(`cover: ${(err as Error).message}`);
    }
  }

  const ids = new Map<string, number | string>();
  for (const image of images) {
    try {
      ids.set(image.placeholder, await uploadImage(payload, image.src, image.alt || title, cache));
    } catch (err) {
      failed.push((err as Error).message);
    }
  }

  const tags = await tagIdsFor(payload, [...new Set(categories)]);

  const created = await payload.create({
    collection: "blog-posts",
    draft: true,
    overrideAccess: true,
    data: {
      title,
      slug: post.slug,
      excerpt,
      coverImage,
      content: fillImages(state, ids),
      tags,
      publishedAt: `${post.date_gmt}Z`,
      _status: "draft",
    } as never,
  });

  return {
    ...base,
    status: "created",
    categories,
    postId: created.id,
    images: { uploaded: cache.size, failed },
  };
}

/**
 * Import one page of WordPress posts as drafts. Posts whose slug already
 * exists are skipped, so running a page twice is safe.
 */
export async function importWordPressPage(
  payload: Payload,
  {
    page,
    perPage,
    dryRun,
    slug,
    replaceDraft = false,
  }: { page: number; perPage: number; dryRun: boolean; slug?: string; replaceDraft?: boolean },
): Promise<ImportPageResult> {
  const { posts, total, totalPages } = await fetchPosts(page, perPage, slug);
  const results: ImportResult[] = [];
  for (const post of posts) {
    try {
      results.push(await importPost(payload, post, dryRun, replaceDraft));
    } catch (err) {
      results.push({
        wordpressId: post.id,
        slug: post.slug,
        title: htmlToText(post.title.rendered),
        status: "error",
        error: (err as Error).message,
      });
    }
  }
  return { page, perPage, total, totalPages, dryRun, results };
}
