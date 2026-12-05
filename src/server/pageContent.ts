import 'server-only'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { toMediaDTO } from '@/lib/mappers'
import {
  ABOUT_DEFAULTS as A,
  paragraphs,
  type AboutContent,
  type PillarIcon,
  type ResponsiveSrcs,
} from '@/lib/about-content'
import { CONTACT_DEFAULTS as C, type ContactPageContent } from '@/lib/contact-content'

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})
const rows = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : [])
const text = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v.trim() ? v.trim() : fallback
const url = (v: unknown): string | undefined => toMediaDTO(v)?.url || undefined

/** Admin photos for computers and phones replace the bundled set; tablets use the computer photo. */
function photos(desktop: unknown, mobile: unknown, fallback: ResponsiveSrcs): ResponsiveSrcs {
  const d = url(desktop)
  const m = url(mobile)
  if (!d && !m) return fallback
  return {
    desktop: d ?? fallback.desktop,
    tablet: d ?? fallback.tablet,
    mobile: m ?? d ?? fallback.mobile,
  }
}

const ICONS: PillarIcon[] = ['globe', 'eye', 'shield']

export function toAboutContent(doc: unknown): AboutContent {
  const c = obj(obj(doc).content)
  const link = (v: unknown, def: { label: string; href: string }) => {
    const o = obj(v)
    return { label: text(o.label, def.label), href: text(o.href, def.href) }
  }
  const paras = (v: unknown, def: string[]) => {
    const p = typeof v === 'string' ? paragraphs(v) : []
    return p.length ? p : def
  }

  const stats = rows(c.stats)
    .map((r) => ({ value: text(r.value, ''), label: text(r.label, '') }))
    .filter((r) => r.value && r.label)
  const pillars = rows(c.pillars)
    .map((r) => ({
      title: text(r.title, ''),
      body: text(r.body, ''),
      icon: (ICONS.includes(r.icon as PillarIcon) ? r.icon : 'globe') as PillarIcon,
    }))
    .filter((r) => r.title)
  const milestones = rows(c.milestones)
    .map((r) => ({ year: text(r.year, ''), title: text(r.title, ''), body: text(r.body, '') }))
    .filter((r) => r.year && r.title)

  return {
    hero: {
      eyebrow: text(c.heroEyebrow, A.hero.eyebrow),
      headline: text(c.heroHeadline, A.hero.headline),
      text: text(c.heroText, A.hero.text),
      images: photos(c.heroImage, c.heroImageMobile, A.hero.images),
    },
    stats: stats.length ? stats : A.stats,
    chairman: {
      eyebrow: text(c.chairmanEyebrow, A.chairman.eyebrow),
      heading: text(c.chairmanHeading, A.chairman.heading),
      text: text(c.chairmanText, A.chairman.text),
      name: text(c.chairmanName, A.chairman.name),
      title: text(c.chairmanTitle, A.chairman.title),
      poster: photos(c.chairmanPoster, null, A.chairman.poster),
      videoUrl: text(c.chairmanVideoUrl, A.chairman.videoUrl),
    },
    story: {
      eyebrow: text(c.storyEyebrow, A.story.eyebrow),
      heading: text(c.storyHeading, A.story.heading),
      beginningHeading: text(c.storyBeginningHeading, A.story.beginningHeading),
      beginning: paras(c.storyBeginning, A.story.beginning),
      presentHeading: text(c.storyPresentHeading, A.story.presentHeading),
      present: paras(c.storyPresent, A.story.present),
      quote: text(c.storyQuote, A.story.quote),
    },
    why: {
      eyebrow: text(c.whyEyebrow, A.why.eyebrow),
      heading: text(c.whyHeading, A.why.heading),
      images: photos(c.whyImage, c.whyImageMobile, A.why.images),
    },
    pillars: {
      eyebrow: text(c.pillarsEyebrow, A.pillars.eyebrow),
      heading: text(c.pillarsHeading, A.pillars.heading),
      items: pillars.length ? pillars : A.pillars.items,
    },
    milestones: {
      eyebrow: text(c.milestonesEyebrow, A.milestones.eyebrow),
      heading: text(c.milestonesHeading, A.milestones.heading),
      items: milestones.length ? milestones : A.milestones.items,
    },
    cta: {
      heading: text(c.ctaHeading, A.cta.heading),
      text: text(c.ctaText, A.cta.text),
      primaryButton: link(c.ctaPrimary, A.cta.primaryButton),
      secondaryButton: link(c.ctaSecondary, A.cta.secondaryButton),
    },
  }
}

export function toContactPageContent(doc: unknown): ContactPageContent {
  const c = obj(obj(doc).content)
  return {
    hero: {
      eyebrow: text(c.heroEyebrow, C.hero.eyebrow),
      heading: text(c.heroHeading, C.hero.heading),
      text: text(c.heroText, C.hero.text),
      image: url(c.heroImage) ?? C.hero.image,
      imageMobile: url(c.heroImageMobile),
      imageAlt: text(c.heroImageAlt, C.hero.imageAlt),
    },
    getInTouch: {
      heading: text(c.getInTouchHeading, C.getInTouch.heading),
      text: text(c.getInTouchText, C.getInTouch.text),
      phonesLabel: text(c.phonesLabel, C.getInTouch.phonesLabel),
      emailLabel: text(c.emailLabel, C.getInTouch.emailLabel),
      addressLabel: text(c.addressLabel, C.getInTouch.addressLabel),
    },
    form: {
      heading: text(c.formHeading, C.form.heading),
      buttonLabel: text(c.formButtonLabel, C.form.buttonLabel),
      note: text(c.formNote, C.form.note),
    },
    showrooms: {
      eyebrow: text(c.showroomsEyebrow, C.showrooms.eyebrow),
      heading: text(c.showroomsHeading, C.showrooms.heading),
      factoryKind: text(c.factoryKind, C.showrooms.factoryKind),
      factoryCity: text(c.factoryCity, C.showrooms.factoryCity),
      factoryState: text(c.factoryState, C.showrooms.factoryState),
      factoryPhone: text(c.factoryPhone, C.showrooms.factoryPhone),
    },
    followHeading: text(c.followHeading, C.followHeading),
  }
}

/** About page content; the original content if the CMS or its new columns aren't available. */
export async function getAboutContent(): Promise<AboutContent> {
  try {
    const payload = await getPayloadClient()
    const doc = await payload.findGlobal({ slug: 'about-page', depth: 1, overrideAccess: false })
    return toAboutContent(doc)
  } catch (err) {
    console.error('[about] Falling back to default content:', err)
    return A
  }
}

/** Contact page text and banner photo; the original content if the CMS isn't available. */
export async function getContactPageContent(): Promise<ContactPageContent> {
  try {
    const payload = await getPayloadClient()
    const doc = await payload.findGlobal({ slug: 'contact-info', depth: 1, overrideAccess: false })
    return toContactPageContent(doc)
  } catch (err) {
    console.error('[contact] Falling back to default content:', err)
    return C
  }
}
