/**
 * Contact page text and photos: types + the copy the page shipped with.
 * Phone numbers, email, address and social links stay in their existing "Contact Info"
 * fields; showrooms come from Dealerships. Empty admin fields fall back to these defaults.
 */

export interface ContactPageContent {
  hero: { eyebrow: string; heading: string; text: string; image: string; imageMobile?: string; imageAlt: string };
  getInTouch: { heading: string; text: string; phonesLabel: string; emailLabel: string; addressLabel: string };
  form: { heading: string; buttonLabel: string; note: string };
  showrooms: {
    eyebrow: string;
    heading: string;
    factoryKind: string;
    factoryCity: string;
    factoryState: string;
    factoryPhone: string;
  };
  followHeading: string;
}

export const CONTACT_DEFAULTS: ContactPageContent = {
  hero: {
    eyebrow: "Contact",
    heading: "We’re here to help",
    text: "Questions about a vehicle, a quote or a service visit? Talk to the team that builds them.",
    image: "/images/contact-hero.webp",
    imageAlt: "IVM fleet vehicles in the factory yard",
  },
  getInTouch: {
    heading: "Get in touch",
    text: "Call, email or send us a message. For showroom visits, see the locations below.",
    phonesLabel: "Sales lines",
    emailLabel: "Email",
    addressLabel: "Factory & head office",
  },
  form: {
    heading: "Send us a message",
    buttonLabel: "Send message",
    note: "By sending this form you agree to be contacted by IVM about your enquiry.",
  },
  showrooms: {
    eyebrow: "Showrooms & service centres",
    heading: "Visit us",
    factoryKind: "Factory & head office",
    factoryCity: "Nnewi",
    factoryState: "Anambra",
    factoryPhone: "0805 445 9560",
  },
  followHeading: "Follow IVM",
}
