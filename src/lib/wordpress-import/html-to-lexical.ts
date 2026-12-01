/**
 * Converts WordPress post HTML into the Lexical JSON Payload's rich-text field
 * stores. Handles paragraphs (including the div-wrapped text WordPress pasted
 * from social media), headings, lists, quotes, links, bold/italic/etc., line
 * breaks, rules, images and YouTube embeds.
 *
 * Images become `upload` blocks. Their media ids are not known yet, so each
 * one is emitted with a placeholder value and listed in `images`; call
 * `fillImages` once the files are uploaded.
 */
import { parse, NodeType, type HTMLElement, type Node } from "node-html-parser";

type LexNode = Record<string, unknown>;

export type ImageRef = { placeholder: string; src: string; alt: string };

export type LexicalState = { root: LexNode };

export type LexicalResult = {
  state: LexicalState;
  images: ImageRef[];
};

const FORMAT = {
  bold: 1,
  italic: 2,
  strikethrough: 4,
  underline: 8,
  code: 16,
  subscript: 32,
  superscript: 64,
} as const;

const INLINE_FORMAT: Record<string, number> = {
  b: FORMAT.bold,
  strong: FORMAT.bold,
  i: FORMAT.italic,
  em: FORMAT.italic,
  u: FORMAT.underline,
  s: FORMAT.strikethrough,
  del: FORMAT.strikethrough,
  strike: FORMAT.strikethrough,
  code: FORMAT.code,
  sub: FORMAT.subscript,
  sup: FORMAT.superscript,
};

/** Never rendered: ads, embedded forms, scripts and other page furniture. */
const SKIP = new Set([
  "script",
  "style",
  "noscript",
  "form",
  "button",
  "input",
  "select",
  "textarea",
  "ins",
  "aside",
  "svg",
  "video",
  "audio",
  "source",
  "object",
  "embed",
  "nav",
]);

const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

const blockBase = () => ({ format: "", indent: 0, version: 1, direction: "ltr" as const });

const textNode = (text: string, format: number): LexNode => ({
  type: "text",
  text,
  format,
  mode: "normal",
  style: "",
  detail: 0,
  version: 1,
});

const paragraph = (children: LexNode[]): LexNode => ({
  type: "paragraph",
  textFormat: 0,
  textStyle: "",
  ...blockBase(),
  children,
});

/** Absolute https URL for a WordPress asset or link. */
export function absoluteUrl(href: string, base: string): string {
  try {
    const url = new URL(href.trim(), base);
    if (url.protocol === "http:") url.protocol = "https:";
    // The old site only answers on www; bare-domain links hang or return 403.
    if (url.hostname === "innosonvehicles.com") url.hostname = "www.innosonvehicles.com";
    return url.toString();
  } catch {
    return href.trim();
  }
}

/** Largest candidate from srcset, else src. */
function bestImageSrc(el: HTMLElement): string {
  const srcset = el.getAttribute("srcset") ?? "";
  let best = el.getAttribute("src") ?? el.getAttribute("data-src") ?? "";
  let bestWidth = 0;
  for (const part of srcset.split(",")) {
    const [url, width] = part.trim().split(/\s+/);
    const w = Number.parseInt(width ?? "", 10);
    if (url && Number.isFinite(w) && w > bestWidth) {
      best = url;
      bestWidth = w;
    }
  }
  return best;
}

function youtubeWatchUrl(src: string): string | null {
  const match = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/i);
  return match ? `https://www.youtube.com/watch?v=${match[1]}` : null;
}

/** Collapse whitespace inside an inline run and trim its ends. */
function tidyInline(nodes: LexNode[]): LexNode[] {
  const out: LexNode[] = [];
  for (const node of nodes) {
    if (node.type === "text") {
      const text = String(node.text).replace(/\s+/g, " ");
      const prev = out[out.length - 1];
      if (prev?.type === "text" && prev.format === node.format) {
        prev.text = String(prev.text) + text;
      } else {
        out.push({ ...node, text });
      }
    } else if (node.type === "link") {
      const children = tidyInline(node.children as LexNode[]);
      if (children.some((c) => c.type === "text" && String(c.text).trim())) {
        out.push({ ...node, children });
      }
    } else {
      out.push(node);
    }
  }
  // Drop a space after a line break and around the ends.
  for (let i = 0; i < out.length; i += 1) {
    const node = out[i];
    if (node.type !== "text") continue;
    const prev = out[i - 1];
    if (i === 0 || prev?.type === "linebreak") node.text = String(node.text).replace(/^\s+/, "");
    const next = out[i + 1];
    if (i === out.length - 1 || next?.type === "linebreak") {
      node.text = String(node.text).replace(/\s+$/, "");
    }
  }
  const cleaned = out.filter((node) => node.type !== "text" || String(node.text) !== "");
  while (cleaned[0]?.type === "linebreak") cleaned.shift();
  while (cleaned[cleaned.length - 1]?.type === "linebreak") cleaned.pop();
  return cleaned;
}

const hasText = (nodes: LexNode[]): boolean =>
  nodes.some(
    (n) =>
      (n.type === "text" && String(n.text).trim() !== "") ||
      (n.type === "link" && hasText(n.children as LexNode[])),
  );

class Converter {
  blocks: LexNode[] = [];
  images: ImageRef[] = [];
  private inline: LexNode[] = [];

  constructor(private base: string) {}

  /** End the current paragraph, if it has any text. */
  flush() {
    const children = tidyInline(this.inline);
    this.inline = [];
    if (hasText(children)) this.blocks.push(paragraph(children));
  }

  private addImage(el: HTMLElement, caption = "") {
    const src = bestImageSrc(el);
    if (!src || src.startsWith("data:")) return;
    const placeholder = `__wp_image_${this.images.length}__`;
    const alt = (el.getAttribute("alt") ?? "").trim() || caption.trim();
    this.images.push({ placeholder, src: absoluteUrl(src, this.base), alt });
    this.flush();
    this.blocks.push({
      type: "upload",
      version: 3,
      format: "",
      id: placeholder,
      fields: null,
      relationTo: "media",
      value: placeholder,
    });
  }

  /** Inline content of an element, as Lexical inline nodes (images hoisted out). */
  private inlineOf(el: HTMLElement, format: number, inLink: boolean): LexNode[] {
    const saved = this.inline;
    this.inline = [];
    for (const child of el.childNodes) this.walk(child, format, inLink, true);
    const result = this.inline;
    this.inline = saved;
    return result;
  }

  walk(node: Node, format = 0, inLink = false, inlineOnly = false): void {
    if (node.nodeType === NodeType.TEXT_NODE) {
      const text = node.text;
      if (text) this.inline.push(textNode(text, format));
      return;
    }
    if (node.nodeType !== NodeType.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.rawTagName?.toLowerCase() ?? "";

    if (!tag) {
      for (const child of el.childNodes) this.walk(child, format, inLink, inlineOnly);
      return;
    }
    if (SKIP.has(tag)) return;

    if (tag in INLINE_FORMAT) {
      for (const child of el.childNodes) this.walk(child, format | INLINE_FORMAT[tag], inLink, inlineOnly);
      return;
    }
    if (tag === "br") {
      this.inline.push({ type: "linebreak", version: 1 });
      return;
    }
    if (tag === "img") {
      if (inlineOnly) {
        // Images can't sit inside a heading, list item or quote; place them after it.
        this.pendingImages.push(el);
      } else {
        this.addImage(el);
      }
      return;
    }
    if (tag === "a") {
      const href = el.getAttribute("href");
      const onlyImage =
        el.querySelectorAll("img").length > 0 && el.text.trim() === "";
      if (!href || inLink || onlyImage || href.startsWith("#") || /^javascript:/i.test(href)) {
        for (const child of el.childNodes) this.walk(child, format, inLink, inlineOnly);
        return;
      }
      const children = this.inlineOf(el, format, true);
      this.inline.push({
        type: "link",
        ...blockBase(),
        version: 3,
        fields: { linkType: "custom", url: absoluteUrl(href, this.base), newTab: false },
        children,
      });
      return;
    }
    if (tag === "iframe") {
      const watch = youtubeWatchUrl(el.getAttribute("src") ?? "");
      if (!watch) return;
      this.flush();
      const title = (el.getAttribute("title") ?? "").trim() || "Watch the video";
      this.blocks.push(
        paragraph([
          {
            type: "link",
            ...blockBase(),
            version: 3,
            fields: { linkType: "custom", url: watch, newTab: true },
            children: [textNode(`▶ ${title}`, 0)],
          },
        ]),
      );
      return;
    }

    if (inlineOnly) {
      // Block-level markup inside a heading / list item / quote: keep the text, separated by a break.
      const before = this.inline.length;
      for (const child of el.childNodes) this.walk(child, format, inLink, true);
      if (this.inline.length > before && /^(p|div|li|tr|blockquote)$/.test(tag)) {
        this.inline.push({ type: "linebreak", version: 1 });
      }
      return;
    }

    if (HEADINGS.has(tag)) {
      this.flush();
      const children = tidyInline(this.inlineOf(el, format, inLink));
      if (hasText(children)) {
        const level = Math.min(Math.max(Number(tag[1]), 2), 4);
        this.blocks.push({ type: "heading", tag: `h${level}`, ...blockBase(), children });
      }
      this.placePendingImages();
      return;
    }
    if (tag === "ul" || tag === "ol") {
      this.flush();
      const list = this.list(el, tag, 0);
      if (list) this.blocks.push(list);
      this.placePendingImages();
      return;
    }
    if (tag === "blockquote") {
      this.flush();
      const children = tidyInline(this.inlineOf(el, format, inLink));
      if (hasText(children)) this.blocks.push({ type: "quote", ...blockBase(), children });
      this.placePendingImages();
      return;
    }
    if (tag === "hr") {
      this.flush();
      this.blocks.push({ type: "horizontalrule", version: 1 });
      return;
    }
    if (tag === "figure") {
      this.flush();
      const caption = el.querySelector("figcaption")?.text.trim() ?? "";
      const imgs = el.querySelectorAll("img");
      if (imgs.length > 0) {
        for (const img of imgs) this.addImage(img, caption);
        if (caption) this.blocks.push(paragraph([textNode(caption, FORMAT.italic)]));
        return;
      }
      for (const child of el.childNodes) this.walk(child, format, inLink);
      this.flush();
      return;
    }

    // p, div, section, table cells and anything else: a block boundary around the children.
    const isInline = /^(span|font|small|big|mark|abbr|cite|q|label|time|var|kbd|samp|tt)$/.test(tag);
    if (!isInline) this.flush();
    for (const child of el.childNodes) this.walk(child, format, inLink);
    if (!isInline) this.flush();
  }

  private pendingImages: HTMLElement[] = [];

  private placePendingImages() {
    const imgs = this.pendingImages;
    this.pendingImages = [];
    for (const img of imgs) this.addImage(img);
  }

  private list(el: HTMLElement, tag: "ul" | "ol", indent: number): LexNode | null {
    const items: LexNode[] = [];
    let value = 1;
    for (const li of el.childNodes) {
      if (li.nodeType !== NodeType.ELEMENT_NODE) continue;
      const liEl = li as HTMLElement;
      if (liEl.rawTagName?.toLowerCase() !== "li") continue;

      const nested: HTMLElement[] = [];
      const saved = this.inline;
      this.inline = [];
      for (const child of liEl.childNodes) {
        const childTag =
          child.nodeType === NodeType.ELEMENT_NODE
            ? (child as HTMLElement).rawTagName?.toLowerCase()
            : "";
        if (childTag === "ul" || childTag === "ol") nested.push(child as HTMLElement);
        else this.walk(child, 0, false, true);
      }
      const children = tidyInline(this.inline);
      this.inline = saved;

      if (hasText(children)) {
        items.push({ type: "listitem", value: value++, ...blockBase(), indent, children });
      }
      for (const sub of nested) {
        const subTag = sub.rawTagName.toLowerCase() as "ul" | "ol";
        const subList = this.list(sub, subTag, indent + 1);
        if (subList) {
          items.push({ type: "listitem", value: value++, ...blockBase(), indent, children: [subList] });
        }
      }
    }
    if (items.length === 0) return null;
    return {
      type: "list",
      listType: tag === "ol" ? "number" : "bullet",
      tag,
      start: 1,
      ...blockBase(),
      indent,
      children: items,
    };
  }
}

export function htmlToLexical(html: string, baseUrl: string): LexicalResult {
  const converter = new Converter(baseUrl);
  const root = parse(html, { comment: false, blockTextElements: { script: false, style: false, noscript: false, pre: true } });
  for (const child of root.childNodes) converter.walk(child);
  converter.flush();

  const children = converter.blocks.length > 0 ? converter.blocks : [paragraph([])];
  return {
    state: { root: { type: "root", ...blockBase(), children } },
    images: converter.images,
  };
}

/**
 * Swap image placeholders for uploaded media ids. Images with no id (failed
 * downloads) are removed.
 */
export function fillImages(state: LexicalState, ids: Map<string, number | string>): LexicalState {
  const visit = (node: LexNode): LexNode | null => {
    if (node.type === "upload" && typeof node.value === "string" && node.value.startsWith("__wp_image_")) {
      const id = ids.get(node.value);
      if (id === undefined) return null;
      return { ...node, value: id, id: `wp${String(id)}${Math.random().toString(36).slice(2, 10)}` };
    }
    if (Array.isArray(node.children)) {
      return {
        ...node,
        children: (node.children as LexNode[]).map(visit).filter((n): n is LexNode => n !== null),
      };
    }
    return node;
  };
  return { root: visit(state.root) as LexNode };
}

/** Plain text from an HTML fragment (titles, excerpts). */
export function htmlToText(html: string): string {
  return parse(html).text.replace(/\s+/g, " ").trim();
}
