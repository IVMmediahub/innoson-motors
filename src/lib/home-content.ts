/**
 * Homepage content: types + the default copy/images.
 *
 * The defaults are exactly what the homepage showed before it became editable in the admin.
 * They are used in two places:
 *   1. as the `defaultValue`s of the "Homepage" global (src/globals/HomePage.ts), and
 *   2. as the fallback for any field an editor leaves empty, or when the CMS can't be reached.
 *
 * No "use client" / "server-only" here: both the Payload config and the components import it.
 */

export interface HomeLink {
  label: string
  href: string
}

/** Which part of a photo stays in view when the screen crops it. */
export type HeroFocus = 'center' | 'top' | 'bottom' | 'left' | 'right'

export const HERO_FOCUS_POSITION: Record<HeroFocus, string> = {
  center: '50% 50%',
  top: '50% 0%',
  bottom: '50% 100%',
  left: '0% 50%',
  right: '100% 50%',
}

export interface HomeHeroSlide {
  id: string
  /** Landscape photo for computers, laptops and phones turned sideways */
  image: string
  /** Optional portrait photo for phones and tablets held upright */
  mobileImage?: string
  alt: string
  eyebrow: string
  title: string
  /** Crop focus on wide screens */
  focus?: HeroFocus
  /** Crop focus on upright screens */
  mobileFocus?: HeroFocus
}

export interface HomeStat {
  /** Digits (optionally ending in "+") animate as an odometer, e.g. "2007" or "7+". Anything else, e.g. "CNG", is shown as plain text. */
  value: string
  label: string
  /** Optional shorter label for phones/tablets */
  shortLabel?: string
}

export interface HomePromoItem {
  id: string
  title: string
  description: string
  shortDescription?: string
  image: string
  href: string
}

export type HomeAppIcon = 'service' | 'warranty' | 'manual' | 'dealer'

export interface HomeAppFeature {
  label: string
  icon: HomeAppIcon
}

export interface HomeContent {
  hero: {
    slides: HomeHeroSlide[]
    primaryButton: HomeLink
    secondaryButton: HomeLink
  }
  video: {
    show: boolean
    videoUrl: string
    poster: string
  }
  offer: {
    show: boolean
    label: string
    title: string
    description: string
    priceLabel: string
    price: string
    image: string
    primaryButton: HomeLink
    secondaryButton: HomeLink
  }
  models: {
    heading: string
    text: string
    button: HomeLink
  }
  madeInNigeria: {
    show: boolean
    eyebrow: string
    heading: string
    text: string
    image: string
    imageAlt: string
    stats: HomeStat[]
    button: HomeLink
  }
  whatsNew: {
    show: boolean
    heading: string
    buttonLabel: string
    items: HomePromoItem[]
  }
  financing: {
    show: boolean
    eyebrow: string
    heading: string
    text: string
    image: string
    imageAlt: string
    primaryButton: HomeLink
    secondaryButton: HomeLink
  }
  app: {
    show: boolean
    eyebrow: string
    badge: string
    heading: string
    text: string
    features: HomeAppFeature[]
    storeCaption: string
    background: string
    phones: string
  }
}

export const HOME_APP_ICONS: Record<HomeAppIcon, string> = {
  service: '/images/home/v2/icons/feature-service.svg',
  warranty: '/images/home/v2/icons/feature-warranty.svg',
  manual: '/images/home/v2/icons/feature-manual.svg',
  dealer: '/images/home/v2/icons/feature-dealer.svg',
}

export const HOME_DEFAULTS: HomeContent = {
  hero: {
    slides: [
      {
        id: 'hero-1',
        image: '/images/home/v2/hero.png',
        eyebrow: 'Nigeria’s first indigenous automaker',
        title: 'Pride of African Roads',
        alt: 'IVM sedan on an open road at sunset',
      },
      {
        id: 'hero-2',
        image: '/images/home/v2/hero.png',
        eyebrow: 'Built for Africa',
        title: 'Unmatched Strength & Durability',
        alt: 'Featured IVM vehicle showpiece',
      },
      {
        id: 'hero-3',
        image: '/images/home/v2/hero.png',
        eyebrow: 'Quality & Reliability',
        title: 'Engineered for Perfection',
        alt: 'IVM vehicle interior',
      },
    ],
    primaryButton: { label: 'Explore Vehicles', href: '/vehicles' },
    secondaryButton: { label: 'Book a Test Drive', href: '/book-a-test-drive' },
  },
  video: {
    show: true,
    videoUrl: '/videos/home-showcase.mp4',
    poster: '/images/home/v2/hero.png',
  },
  offer: {
    show: true,
    label: 'Special offer',
    title: 'So it’s time for a new ride.',
    description: 'Brand-new, made in Nigeria, with Access Bank financing available.',
    priceLabel: 'Starting from',
    price: '₦28,000,000',
    image: '/images/home/v2/offer.png',
    primaryButton: { label: 'Get a Quote', href: '/contact' },
    secondaryButton: { label: 'Discover More', href: '/vehicles' },
  },
  models: {
    heading: 'Explore Our Car Models',
    text: 'Brand-new vehicles built in Nnewi for African roads.',
    button: { label: 'See All Models', href: '/vehicles' },
  },
  madeInNigeria: {
    show: true,
    eyebrow: 'Made in Nnewi, Nigeria',
    heading: 'Built in Nnewi, for Africa.',
    text: 'Designed and built at our plant in Nnewi, Anambra State - brand-new vehicles engineered for African roads, backed by local parts and service.',
    image: '/images/home/v2/factory.png',
    imageAlt: 'IVM production line at the Nnewi plant',
    stats: [
      { value: '2007', label: 'Founded in Nnewi' },
      { value: '2010', label: 'Vehicle plant commissioned', shortLabel: 'Plant commissioned' },
      { value: 'CNG', label: 'Gas-powered buses since 2022', shortLabel: 'Gas buses since 2022' },
      { value: '7+', label: 'African export markets' },
    ],
    button: { label: 'Our Story', href: '/about' },
  },
  whatsNew: {
    show: true,
    heading: 'What’s New at IVM',
    buttonLabel: 'Read More',
    items: [
      {
        id: 'n1',
        title: 'Newest Car Model',
        description: 'Comfort, technology and space - built in Nnewi.',
        shortDescription: 'Comfort and space, built in Nnewi.',
        image: '/images/home/v2/promo-1.png',
        href: '/vehicles',
      },
      {
        id: 'n2',
        title: 'Electric Mobility',
        description: 'The next chapter of made-in-Nigeria driving.',
        shortDescription: 'Made-in-Nigeria driving, electric.',
        image: '/images/home/v2/promo-2.png',
        href: '/vehicles',
      },
      {
        id: 'n3',
        title: 'Explore the Range',
        description: '24 models, built in Nnewi.',
        image: '/images/home/v2/promo-3.png',
        href: '/vehicles',
      },
    ],
  },
  financing: {
    show: true,
    eyebrow: 'Financing',
    heading: 'Drive now. Pay in flexible instalments.',
    text: 'Own a brand-new IVM vehicle with the Access Bank Auto Finance Plan, and spread your repayments over up to 36 months.',
    image: '/images/home/v2/payment.png',
    imageAlt: 'Handing over the keys to a new IVM',
    primaryButton: { label: 'See Payment Plans', href: '/financing' },
    secondaryButton: { label: 'Get a Quote', href: '/contact' },
  },
  app: {
    show: true,
    eyebrow: 'IVM App',
    badge: 'Coming soon',
    heading: 'Your IVM, always within reach.',
    text: 'Soon you’ll be able to manage your vehicle, book a service, check your warranty and find a dealer - all from your phone.',
    features: [
      { icon: 'service', label: 'Book a service' },
      { icon: 'warranty', label: 'Warranty' },
      { icon: 'manual', label: 'Owner’s manual' },
      { icon: 'dealer', label: 'Find a dealer' },
    ],
    storeCaption: 'Coming soon to the',
    background: '/images/home/v2/app-card.png',
    phones: '/images/home/v2/app-phones.png',
  },
}
