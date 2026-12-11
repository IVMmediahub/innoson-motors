import type { ModelDetailDTO } from "@/types/dto";
import { resolveVehicleLabels, type VehicleLabels } from "@/lib/vehicle-page-labels";
import { resolveVehicleVisibility, type VehicleVisibility } from "@/lib/vehicle-page-visibility";

export type DetailStat = { value: string; label: string };
export type DetailFeature = { title: string; body: string };
export type DetailSpec = { label: string; value: string };
export type DetailColour = { name: string; hex: string; image?: string | null };
export type DetailPhoto = { image: string; caption: string };

/** "dark": white text over a darkened photo. "light": dark text on white, for studio photos. */
export type DetailTone = "dark" | "light";

export type DetailGallery = {
  eyebrow: string;
  heading: string;
  /** Wide image for computers (and phones too when there is no mobile image) */
  featuredImage: string;
  /** Optional portrait image for upright phones and tablets */
  featuredImageMobile?: string;
  /** CSS object-position for the featured image on upright screens */
  featuredMobileFocus?: string;
  tone: DetailTone;
  /** Portrait cards suit close-up studio shots; landscape cards suit wide photos */
  photoShape: "landscape" | "portrait";
  photos: DetailPhoto[];
};

export type VehicleDetailContent = {
  name: string;
  eyebrow: string;
  description: string;
  heroStats: DetailStat[];
  heroImage: string;
  heroImageMobile?: string;
  heroStyle: "photo" | "studio";
  colourPreview: string;
  colours: DetailColour[];
  overviewHeading: string;
  overviewBody: string[];
  designFeatures: DetailFeature[];
  specs: DetailSpec[];
  technologyFeatures: DetailFeature[];
  statsBar: DetailStat[];
  exterior: DetailGallery;
  interior: DetailGallery;
  video: { eyebrow: string; heading: string; poster: string; src: string };
  technology: { heading: string; body: string; image: string };
  cta: { heading: string; body: string };
  brochureUrl: string | null;
  /** Section names, headings and button text (admin overrides filled with defaults). */
  labels: VehicleLabels;
  /** Which screens each block shows on. */
  visibility: VehicleVisibility;
};

/** Figma "Vehicle Detail (IVM Caris)" copy, used verbatim for the Caris. */
/** Caris studio photography (public/images/caris), used wherever the admin leaves a slot empty. */
const CARIS_PHOTOS = {
  hero: "/images/caris/caris-hero-studio.png",
  exteriorWide: "/images/caris/caris-exterior-front-wide.jpg",
  headlight: "/images/caris/caris-headlight.jpg",
  rear: "/images/caris/caris-rear.jpg",
  tailLight: "/images/caris/caris-tail-light.jpg",
  dashboard: "/images/caris/caris-dashboard.jpg",
  seats: "/images/caris/caris-seats.jpg",
  console: "/images/caris/caris-console.jpg",
};

/** G80 photography (public/images/g80), used wherever the admin leaves a slot empty. */
const G80_PHOTOS = {
  exteriorWide: "/images/g80/g80-exterior-side-wide.png",
  exteriorMobile: "/images/g80/g80-exterior-side-mobile.png",
  front: "/images/g80/g80-front.png",
  grille: "/images/g80/g80-grille-headlights.png",
  rear: "/images/g80/g80-rear.png",
  dashboardWide: "/images/g80/g80-dashboard-wide.png",
  dashboardMobile: "/images/g80/g80-dashboard-mobile.png",
  terrainSelector: "/images/g80/g80-terrain-selector.png",
};

const CARIS = {
  eyebrow: "Sedan · Bold and elegant",
  description: "Long-journey experience with short commute convenience.",
  heroStats: [
    { value: '2.0L', label: "Petrol engine" },
    { value: '10"', label: "Multimedia display" },
    { value: "R17", label: "205/50 tyres" },
  ],
  overviewHeading: "Sleek, sporty, modern sedan.",
  overviewBody: [
    "IVM Caris is a premium sedan designed for long journeys and daily commuting.",
    "It is one of our forays into future car design. Its sleek look gives you the comfort, sophistication and experience you want in a modern car — the beauty you want to explore, and the strength you need to keep enjoying it.",
  ],
  colours: [
    { name: "Black", hex: "#141417" },
    { name: "Silver", hex: "#BFC2C7" },
    { name: "White", hex: "#F7F7F7" },
    { name: "Red", hex: "#B81A1F" },
    { name: "Blue", hex: "#1A4599" },
    { name: "Grey", hex: "#6B7078" },
  ] satisfies DetailColour[],
  designFeatures: [
    {
      title: "Improved exhaust tech",
      body: "Energetic performance and stability over long distances, with better fuel efficiency and a cooler-running engine.",
    },
    {
      title: "Adjustable passenger seats",
      body: "Stay relaxed and comfortable on every journey.",
    },
    {
      title: "Air-conditioned leather seats",
      body: "A cool, lush feel, even on the hottest days.",
    },
    {
      title: "LED front lights",
      body: "Bright, clear vision when you drive at night.",
    },
    {
      title: "Multimedia system",
      body: "Play your music and connect your devices on the 10-inch display.",
    },
    {
      title: "Automatic folding side mirrors",
      body: "Park in tight spaces without worrying about your mirrors.",
    },
    {
      title: "Airbags",
      body: "Front airbags help protect you in a collision.",
    },
  ] satisfies DetailFeature[],
  specs: [
    { label: "Body type", value: "Compact sedan" },
    { label: "Engine", value: "2.0L petrol" },
    { label: "Seats", value: "5" },
    { label: "Display", value: "10-inch multimedia" },
    { label: "Tyres", value: "205/50 R17" },
    { label: "Airbags", value: "Front" },
    { label: "Dimensions (L × W × H)", value: "4,600 × 1,600 × 1,570 mm" },
  ] satisfies DetailSpec[],
  technologyFeatures: [
    {
      title: "Reverse camera",
      body: "Rear view shown on the 10-inch display when you reverse.",
    },
    {
      title: "10-inch multimedia system",
      body: "Music, calls and device connectivity on one screen.",
    },
    {
      title: "LED front lights",
      body: "Modern lighting for clearer night driving.",
    },
  ] satisfies DetailFeature[],
  statsBar: [
    { value: "Compact sedan", label: "Body type" },
    { value: "5", label: "Seats" },
    { value: "4,600 mm", label: "Length" },
  ] satisfies DetailStat[],
  videoHeading: "See the Caris on the road.",
  technology: {
    heading: "Reverse camera",
    body: "Park and reverse with confidence. The rear camera feed appears on the 10-inch multimedia display, so tight spaces are easier to handle.",
  },
};

const DEFAULT_COLOURS: DetailColour[] = CARIS.colours;
const DEFAULT_DESCRIPTION =
  "Every Innoson vehicle is built for Nigerian roads — combining comfort, capability and technology you can rely on every day.";

/** "INNOSON Caris" → "IVM Caris" so the page matches the IVM wordmark. */
function displayName(name: string): string {
  return name.replace(/^innoson\s+/i, "IVM ").trim();
}

function withoutTrailingStop(text: string): string {
  return text.trim().replace(/\.$/, "");
}

function collectText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as { text?: unknown; children?: unknown[] };
  if (typeof n.text === "string") return n.text;
  if (Array.isArray(n.children)) return n.children.map(collectText).join("");
  return "";
}

function lexicalParagraphs(lexical: unknown): string[] {
  if (!lexical || typeof lexical !== "object") return [];
  const root = (lexical as { root?: { children?: unknown[] } }).root;
  if (!Array.isArray(root?.children)) return [];
  return root.children
    .map((node) => collectText(node).replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** "Improved exhaust tech – Longer copy" → title + body. */
function featuresFromParagraphs(paragraphs: string[]): DetailFeature[] {
  return paragraphs.map((paragraph) => {
    const match = paragraph.match(/^(.{2,90}?)(?:\s+[–—]\s+|\s+-\s+|:\s+)(.+)$/);
    if (match) return { title: match[1].trim(), body: match[2].trim() };
    return {
      title: paragraph.length > 64 ? `${paragraph.slice(0, 61).trimEnd()}…` : paragraph,
      body: paragraph.length > 64 ? paragraph : "",
    };
  });
}

function findSpec(model: ModelDetailDTO, needles: string[]): string | undefined {
  const spec = model.specs?.find((row) =>
    needles.some((needle) => row.label.toLowerCase().includes(needle)),
  );
  return spec?.value;
}

function shortValue(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const first = value.split(/[,/(]/)[0].trim();
  return first.length > 0 && first.length <= 14 ? first : fallback;
}

/**
 * Which hero layout a model page uses. Without an admin hero image the Caris shows its
 * studio cut-out, which needs the studio layout. Shared with the page so the navigation
 * bar can switch to its solid style over the light studio hero.
 */
export function heroStyleFor(model: Pick<ModelDetailDTO, "slug" | "heroStyle" | "heroImage" | "gallery">): "photo" | "studio" {
  const adminHero = model.heroImage?.url ?? model.gallery?.[0]?.image?.url;
  if (!adminHero && model.slug === "caris") return "studio";
  return model.heroStyle ?? "photo";
}

/**
 * Maps a Payload model onto the vehicle-detail design. The Caris is the
 * reference design, so it always uses the Figma copy; every other model is
 * filled from its CMS content with the same set of sections.
 */
export function buildVehicleDetail(model: ModelDetailDTO): VehicleDetailContent {
  const isCaris = model.slug === "caris";
  const isG80 = model.slug === "g80";
  // Admin "Vehicle page" content: anything set there wins over the defaults below.
  const page = model.page;
  const pageImage = (media: { url?: string } | null | undefined) => media?.url || undefined;
  const name = isCaris ? "IVM Caris" : displayName(model.name);
  const gallery = model.gallery ?? [];
  const descriptionPlain = lexicalParagraphs(model.description);
  const designPlain = lexicalParagraphs(model.design);
  const technologyPlain = lexicalParagraphs(model.technology);

  const category = model.category?.name?.trim() || "IVM";
  const bodyType = isCaris
    ? "Sedan"
    : category.replace(/s$/i, "").replace(/^suv$/i, "SUV");
  const tagline = model.tagline ? withoutTrailingStop(model.tagline) : "";
  const eyebrow = page?.heroEyebrow
    ? page.heroEyebrow
    : isCaris
    ? CARIS.eyebrow
    : tagline
      ? `${bodyType} · ${tagline}`
      : bodyType;

  const description = page?.heroDescription
    ? page.heroDescription
    : isCaris
    ? CARIS.description
    : (descriptionPlain[0] ?? model.summary ?? DEFAULT_DESCRIPTION);

  const heroStats: DetailStat[] = page?.heroStats.length
    ? page.heroStats
    : isCaris
    ? CARIS.heroStats
    : [
        {
          value: shortValue(
            findSpec(model, ["engine", "capacity", "motor", "power"]),
            bodyType,
          ),
          label: "Engine",
        },
        {
          value: shortValue(
            findSpec(model, ["seating", "seat", "drive", "transmission"]),
            "5",
          ),
          label: "Seats",
        },
        {
          value: shortValue(
            findSpec(model, ["tyre", "wheel", "tire"]),
            findSpec(model, ["fuel", "range", "battery"])?.slice(0, 12) ?? "R17",
          ),
          label: "Tyres",
        },
      ];

  const highlights = (model.highlights ?? []).map((item) => ({
    title: item.title,
    body: item.description,
  }));

  const designFallback = featuresFromParagraphs(designPlain);
  const designFeatures = page?.designFeatures.length
    ? page.designFeatures
    : isCaris
    ? CARIS.designFeatures
    : highlights.length > 0
      ? highlights
      : designFallback.length > 0
        ? designFallback
        : [
            {
              title: "Built for everyday driving",
              body: description || DEFAULT_DESCRIPTION,
            },
          ];

  const technologyFeatures = page?.technologyFeatures.length
    ? page.technologyFeatures
    : isCaris
    ? CARIS.technologyFeatures
    : featuresFromParagraphs(technologyPlain).length > 0
      ? featuresFromParagraphs(technologyPlain)
      : designFeatures.slice(0, 3);

  const specs: DetailSpec[] = page?.specs.length
    ? page.specs
    : isCaris
    ? CARIS.specs
    : (model.specs ?? [])
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .slice(0, 10)
        .map((row) => ({ label: row.label, value: row.value }));

  const specsOrFallback =
    specs.length > 0
      ? specs
      : [
          { label: "Body type", value: bodyType },
          { label: "Seats", value: "5" },
        ];

  const statsBar: DetailStat[] = page?.statsBar.length
    ? page.statsBar
    : isCaris
    ? CARIS.statsBar
    : [
        {
          value: findSpec(model, ["body", "type"]) ?? bodyType,
          label: "Body type",
        },
        {
          value: shortValue(findSpec(model, ["seating", "seat"]), "5"),
          label: "Seats",
        },
        {
          value: findSpec(model, ["length", "dimension"]) ?? "—",
          label: "Length",
        },
      ];

  // Images and colours always come from the admin when they are set, for every
  // model including the Caris. The bundled files below are only fallbacks for
  // slots the admin has left empty.
  const colours: DetailColour[] =
    (model.colorOptions ?? []).length > 0
      ? model.colorOptions.slice(0, 6).map((colour) => ({
          name: colour.name.trim(),
          hex: colour.hexCode || "#D9D9D9",
          image: colour.image?.url ?? null,
        }))
      : DEFAULT_COLOURS;

  const galleryImage = (index: number): string | undefined =>
    gallery[index]?.image?.url;

  const adminHero = model.heroImage?.url ?? galleryImage(0);
  const heroImage = adminHero ?? (isCaris ? CARIS_PHOTOS.hero : "/images/hero-caris.png");
  const heroStyle = heroStyleFor(model);
  const heroImageMobile =
    heroStyle === "photo" && model.heroImage?.url ? model.heroImageMobile?.url : undefined;

  // The Caris has its own studio photography; other models fall back to the generic set.
  const exteriorFeatured =
    pageImage(page?.exterior.image) ??
    galleryImage(1) ??
    (isCaris ? CARIS_PHOTOS.exteriorWide : isG80 ? G80_PHOTOS.exteriorWide : "/images/exterior-hero.png");
  const exteriorDefaultImage = !pageImage(page?.exterior.image) && !galleryImage(1);
  const exteriorIsStudio = page?.exterior.style
    ? page.exterior.style === "studio"
    : isCaris && exteriorDefaultImage;
  const exteriorMobile =
    pageImage(page?.exterior.imageMobile) ??
    (isG80 && exteriorDefaultImage ? G80_PHOTOS.exteriorMobile : undefined);
  const exteriorPhotos: DetailPhoto[] = page?.exterior.photos.length
    ? page.exterior.photos.map((p) => ({ image: p.image.url, caption: p.caption }))
    : isG80
    ? [
        { image: galleryImage(2) ?? G80_PHOTOS.front, caption: gallery[2]?.caption ?? "Commanding presence" },
        { image: galleryImage(3) ?? G80_PHOTOS.grille, caption: gallery[3]?.caption ?? "Adaptive LED headlamps" },
        { image: G80_PHOTOS.rear, caption: "Rear-mounted spare wheel" },
      ]
    : isCaris
    ? [
        { image: galleryImage(2) ?? CARIS_PHOTOS.headlight, caption: gallery[2]?.caption ?? "LED headlights" },
        { image: galleryImage(3) ?? CARIS_PHOTOS.rear, caption: gallery[3]?.caption ?? "Rear design" },
        { image: CARIS_PHOTOS.tailLight, caption: "Signature tail lights" },
      ]
    : [
        {
          image: galleryImage(2) ?? "/images/exterior-detail-1.png",
          caption: gallery[2]?.caption ?? "Front design",
        },
        {
          image: galleryImage(3) ?? "/images/exterior-detail-2.png",
          caption: gallery[3]?.caption ?? "Rear design",
        },
      ];

  const interiorFeatured =
    pageImage(page?.interior.image) ??
    galleryImage(4) ??
    (isCaris ? CARIS_PHOTOS.dashboard : isG80 ? G80_PHOTOS.dashboardWide : "/images/interior-hero.jpg");
  const interiorDefaultImage = !pageImage(page?.interior.image) && !galleryImage(4);
  const interiorMobile =
    pageImage(page?.interior.imageMobile) ??
    (isG80 && interiorDefaultImage ? G80_PHOTOS.dashboardMobile : undefined);
  // G80: the dashboard is the banner and the terrain selector a full-width card below it.
  const interiorPhotos: DetailPhoto[] = page?.interior.photos.length
    ? page.interior.photos.map((p) => ({ image: p.image.url, caption: p.caption }))
    : isG80
    ? [
        {
          image: galleryImage(5) ?? G80_PHOTOS.terrainSelector,
          caption: gallery[5]?.caption ?? "4x4 terrain selector: 2H, 4H and 4L",
        },
        ...(galleryImage(6) ? [{ image: galleryImage(6)!, caption: gallery[6]?.caption ?? "" }] : []),
      ]
    : [
    {
      image: galleryImage(5) ?? (isCaris ? CARIS_PHOTOS.seats : "/images/interior-detail-1.png"),
      caption: gallery[5]?.caption ?? (isCaris ? "Air-conditioned leather seats" : "Comfortable seating"),
    },
    {
      image: galleryImage(6) ?? (isCaris ? CARIS_PHOTOS.console : "/images/interior-detail-2.png"),
      caption: gallery[6]?.caption ?? (isCaris ? "10-inch multimedia and controls" : "Intuitive controls"),
    },
    ];

  const technologyDefault =
    (isCaris && !page?.technologyFeatures.length) || technologyFeatures.length === 0
      ? CARIS.technology
      : {
          heading: technologyFeatures[0].title,
          body: technologyFeatures[0].body || description,
        };
  const technology = {
    heading: page?.technologyHeading ?? technologyDefault.heading,
    body: page?.technologyBody ?? technologyDefault.body,
  };

  return {
    name,
    eyebrow,
    description,
    heroStats,
    heroImage,
    heroImageMobile,
    heroStyle,
    colourPreview:
      pageImage(page?.colourPreview) ??
      (isCaris ? "/images/vehicle-card-sedan.png" : "/images/vehicle-card-suv.png"),
    colours,
    overviewHeading: page?.overviewHeading
      ? page.overviewHeading
      : isCaris
      ? CARIS.overviewHeading
      : tagline
        ? `${tagline}.`
        : `${name} at a glance.`,
    overviewBody: page?.overviewBody.length
      ? page.overviewBody
      : isCaris
      ? CARIS.overviewBody
      : descriptionPlain.length > 0
        ? descriptionPlain
        : [description],
    designFeatures,
    specs: specsOrFallback,
    technologyFeatures,
    statsBar,
    exterior: {
      eyebrow: page?.exterior.eyebrow ?? "Exterior design",
      heading: page?.exterior.heading ?? "The bold experience.",
      featuredImage: exteriorFeatured,
      featuredImageMobile: exteriorMobile,
      tone: exteriorIsStudio ? "light" : "dark",
      photoShape: page?.exterior.cardShape ?? (isCaris || isG80 ? "portrait" : "landscape"),
      photos: exteriorPhotos,
    },
    interior: {
      eyebrow: page?.interior.eyebrow ?? "Interior design",
      heading: page?.interior.heading ?? "Thoughtful details, all around you.",
      featuredImage: interiorFeatured,
      featuredImageMobile: interiorMobile,
      // The dashboard photo keeps the steering wheel and screen in view on phones
      featuredMobileFocus: isCaris && interiorDefaultImage ? "32% 50%" : undefined,
      tone: page?.interior.style === "studio" ? "light" : "dark",
      photoShape: page?.interior.cardShape ?? (isCaris ? "portrait" : "landscape"),
      photos: interiorPhotos,
    },
    video: {
      eyebrow: page?.videoEyebrow ?? "Driving video",
      heading: page?.videoHeading ?? (isCaris ? CARIS.videoHeading : `See the ${name} on the road.`),
      poster: pageImage(page?.videoPoster) ?? galleryImage(7) ?? "/images/hero-caris.png",
      src: page?.videoUrl ?? "/videos/home-showcase.mp4",
    },
    technology: {
      ...technology,
      image: pageImage(page?.technologyImage) ?? galleryImage(8) ?? "/images/tech-reverse-camera.png",
    },
    cta: {
      heading: page?.ctaHeading ?? `Own the ${name}`,
      body: page?.ctaBody ?? "Get a quote, or visit a showroom and drive it first.",
    },
    brochureUrl: pdfUrl(model.brochure?.url),
    labels: resolveVehicleLabels(model.page?.labels),
    visibility: resolveVehicleVisibility(model.page?.visibility),
  };
}

/** The uploaded brochure, if it is a PDF (an image picked by mistake is ignored). */
function pdfUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return /\.pdf(?:$|[?#])/i.test(url) ? url : null;
}
