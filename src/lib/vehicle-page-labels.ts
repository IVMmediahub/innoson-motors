/**
 * Fixed text on every vehicle page (section names, headings, button labels).
 * Each can be changed per vehicle in the admin: Models → Vehicle page →
 * "Labels & buttons". An empty field keeps the text below.
 */
export const VEHICLE_LABEL_DEFAULTS = {
  navColours: 'Colours',
  navOverview: 'Overview',
  navExterior: 'Exterior',
  navInterior: 'Interior',
  navVideo: 'Video',
  navTechnology: 'Technology',
  coloursEyebrow: 'Colours',
  coloursHeading: 'Choose your look',
  coloursNote: 'Colour availability varies by showroom.',
  overviewEyebrow: 'Overview',
  designTitle: 'Design',
  specsTitle: 'Specifications',
  technologyTitle: 'Technology',
  technologyEyebrow: 'Technology',
  orderButton: 'Order Now',
  testDriveButton: 'Book a Test Drive',
  brochureButton: 'Download Brochure (PDF)',
} as const

export type VehicleLabelKey = keyof typeof VEHICLE_LABEL_DEFAULTS
export type VehicleLabels = Record<VehicleLabelKey, string>

/** Admin field name for a label, e.g. specsTitle → labelSpecsTitle (column page_label_specs_title). */
export const labelFieldName = (key: VehicleLabelKey) =>
  `label${key.charAt(0).toUpperCase()}${key.slice(1)}`

/** What each field is called in the admin, grouped by where it appears on the page. */
export const VEHICLE_LABEL_ADMIN: { heading: string; fields: { key: VehicleLabelKey; label: string }[] }[] = [
  {
    heading: 'Section bar (below the top banner)',
    fields: [
      { key: 'navColours', label: 'Colours link' },
      { key: 'navOverview', label: 'Overview link' },
      { key: 'navExterior', label: 'Exterior link' },
      { key: 'navInterior', label: 'Interior link' },
      { key: 'navVideo', label: 'Video link' },
      { key: 'navTechnology', label: 'Technology link' },
    ],
  },
  {
    heading: 'Colours section',
    fields: [
      { key: 'coloursEyebrow', label: 'Small label' },
      { key: 'coloursHeading', label: 'Heading' },
      { key: 'coloursNote', label: 'Note under the colours' },
    ],
  },
  {
    heading: 'Overview section',
    fields: [
      { key: 'overviewEyebrow', label: 'Small label' },
      { key: 'designTitle', label: 'Design tab title' },
      { key: 'specsTitle', label: 'Specifications tab title' },
      { key: 'technologyTitle', label: 'Technology tab title' },
    ],
  },
  {
    heading: 'Technology section',
    fields: [{ key: 'technologyEyebrow', label: 'Small label' }],
  },
  {
    heading: 'Buttons',
    fields: [
      { key: 'orderButton', label: 'Order button' },
      { key: 'testDriveButton', label: 'Test drive button' },
      { key: 'brochureButton', label: 'Brochure button' },
    ],
  },
]

/** Fills any empty label with the default text. */
export function resolveVehicleLabels(
  overrides: Partial<Record<VehicleLabelKey, string | null>> | null | undefined,
): VehicleLabels {
  const out = { ...VEHICLE_LABEL_DEFAULTS } as VehicleLabels
  for (const key of Object.keys(VEHICLE_LABEL_DEFAULTS) as VehicleLabelKey[]) {
    const value = overrides?.[key]
    if (typeof value === 'string' && value.trim()) out[key] = value.trim()
  }
  return out
}
