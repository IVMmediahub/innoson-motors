import 'server-only'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { toMediaDTO } from '@/lib/mappers'
import {
  HOME_DEFAULTS as D,
  type HomeAppIcon,
  type HeroFocus,
  type HomeContent,
  type HomeLink,
} from '@/lib/home-content'

type Obj = Record<string, unknown>

const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})

/** Non-empty text, otherwise the default. */
const text = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v.trim() ? v.trim() : fallback

/** Optional text: never saved → default; saved empty → empty (lets editors hide it). */
const optionalText = (v: unknown, fallback: string): string =>
  typeof v === 'string' ? v.trim() : fallback

const flag = (v: unknown): boolean => (typeof v === 'boolean' ? v : true)

/** Uploaded image URL, otherwise the default image path. */
const img = (v: unknown, fallback: string): string => toMediaDTO(v)?.url || fallback

const link = (v: unknown, fallback: HomeLink): HomeLink => {
  const o = obj(v)
  return { label: text(o.label, fallback.label), href: text(o.href, fallback.href) }
}

const rows = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : [])

const ICONS: HomeAppIcon[] = ['service', 'warranty', 'manual', 'dealer']
const FOCUS: HeroFocus[] = ['center', 'top', 'bottom', 'left', 'right']
const focus = (v: unknown): HeroFocus => (FOCUS.includes(v as HeroFocus) ? (v as HeroFocus) : 'center')

/** Turns the saved "Homepage" global into HomeContent, filling every gap from the defaults. */
export function toHomeContent(doc: unknown): HomeContent {
  const d = obj(doc)
  const hero = obj(d.hero)
  const video = obj(d.video)
  const offer = obj(d.offer)
  const models = obj(d.models)
  const made = obj(d.madeInNigeria)
  const news = obj(d.whatsNew)
  const fin = obj(d.financing)
  const app = obj(d.app)

  const slides = rows(hero.slides)
    .map((s, i) => {
      const def = D.hero.slides[i] ?? D.hero.slides[0]
      return {
        id: String(s.id ?? `slide-${i}`),
        eyebrow: optionalText(s.eyebrow, def.eyebrow),
        title: text(s.title, ''),
        image: img(s.image, def.image),
        mobileImage: toMediaDTO(s.mobileImage)?.url || undefined,
        alt: text(s.alt, toMediaDTO(s.image)?.alt || def.alt),
        focus: focus(s.focus),
        mobileFocus: focus(s.mobileFocus),
      }
    })
    .filter((s) => s.title)

  const stats = rows(made.stats)
    .map((s) => ({
      value: text(s.value, ''),
      label: text(s.label, ''),
      shortLabel: text(s.shortLabel, '') || undefined,
    }))
    .filter((s) => s.value && s.label)

  const items = rows(news.items)
    .map((t, i) => {
      const def = D.whatsNew.items[i] ?? D.whatsNew.items[0]
      return {
        id: String(t.id ?? `tile-${i}`),
        title: text(t.title, ''),
        description: text(t.description, ''),
        shortDescription: text(t.shortDescription, '') || undefined,
        image: img(t.image, def.image),
        href: text(t.href, '/vehicles'),
      }
    })
    .filter((t) => t.title)

  const features = rows(app.features)
    .map((f) => ({
      label: text(f.label, ''),
      icon: (ICONS.includes(f.icon as HomeAppIcon) ? f.icon : 'service') as HomeAppIcon,
    }))
    .filter((f) => f.label)

  return {
    hero: {
      slides: slides.length ? slides : D.hero.slides,
      primaryButton: link(hero.primaryButton, D.hero.primaryButton),
      secondaryButton: link(hero.secondaryButton, D.hero.secondaryButton),
    },
    video: {
      show: flag(video.show),
      videoUrl: text(video.videoUrl, D.video.videoUrl),
      poster: img(video.poster, D.video.poster),
    },
    offer: {
      show: flag(offer.show),
      label: text(offer.label, D.offer.label),
      title: text(offer.title, D.offer.title),
      description: text(offer.description, D.offer.description),
      priceLabel: optionalText(offer.priceLabel, D.offer.priceLabel),
      price: optionalText(offer.price, D.offer.price),
      image: img(offer.image, D.offer.image),
      primaryButton: link(offer.primaryButton, D.offer.primaryButton),
      secondaryButton: link(offer.secondaryButton, D.offer.secondaryButton),
    },
    models: {
      heading: text(models.heading, D.models.heading),
      text: text(models.text, D.models.text),
      button: link(models.button, D.models.button),
    },
    madeInNigeria: {
      show: flag(made.show),
      eyebrow: text(made.eyebrow, D.madeInNigeria.eyebrow),
      heading: text(made.heading, D.madeInNigeria.heading),
      text: text(made.text, D.madeInNigeria.text),
      image: img(made.image, D.madeInNigeria.image),
      imageAlt: text(made.imageAlt, D.madeInNigeria.imageAlt),
      stats: stats.length ? stats : D.madeInNigeria.stats,
      button: link(made.button, D.madeInNigeria.button),
    },
    whatsNew: {
      show: flag(news.show),
      heading: text(news.heading, D.whatsNew.heading),
      buttonLabel: text(news.buttonLabel, D.whatsNew.buttonLabel),
      items: items.length ? items : D.whatsNew.items,
    },
    financing: {
      show: flag(fin.show),
      eyebrow: text(fin.eyebrow, D.financing.eyebrow),
      heading: text(fin.heading, D.financing.heading),
      text: text(fin.text, D.financing.text),
      image: img(fin.image, D.financing.image),
      imageAlt: text(fin.imageAlt, D.financing.imageAlt),
      primaryButton: link(fin.primaryButton, D.financing.primaryButton),
      secondaryButton: link(fin.secondaryButton, D.financing.secondaryButton),
    },
    app: {
      show: flag(app.show),
      eyebrow: text(app.eyebrow, D.app.eyebrow),
      badge: optionalText(app.badge, D.app.badge),
      heading: text(app.heading, D.app.heading),
      text: text(app.text, D.app.text),
      features: features.length ? features : D.app.features,
      storeCaption: text(app.storeCaption, D.app.storeCaption),
      background: img(app.background, D.app.background),
      phones: img(app.phones, D.app.phones),
    },
  }
}

/**
 * Homepage content from the admin. If the CMS can't be reached (or the "Homepage" table
 * hasn't been created in the database yet) the page still renders with the original content.
 */
export async function getHomeContent(): Promise<HomeContent> {
  try {
    const payload = await getPayloadClient()
    const doc = await payload.findGlobal({ slug: 'home-page', depth: 1, overrideAccess: false })
    return toHomeContent(doc)
  } catch (err) {
    console.error('[home] Falling back to default homepage content:', err)
    return D
  }
}
