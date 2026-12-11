/**
 * Per-vehicle "Show on" setting for each block of the vehicle page.
 * Set in the admin: Models → Vehicle page → "Show / hide sections".
 *
 * Mobile vs desktop follows the page's own layout switch at 1024px wide
 * (Tailwind `lg`), so "Mobile & tablet" means narrower than 1024px.
 */
export const VISIBILITY_OPTIONS = [
  { label: 'All screens', value: 'all' },
  { label: 'Desktop only (1024px and wider)', value: 'desktop' },
  { label: 'Mobile & tablet only (narrower than 1024px)', value: 'mobile' },
  { label: 'Hidden on all screens', value: 'hidden' },
] as const

export type Visibility = (typeof VISIBILITY_OPTIONS)[number]['value']

/** Blocks that can be hidden, in page order, with their admin names. */
export const VEHICLE_BLOCKS = [
  { key: 'colours', label: 'Colours section' },
  { key: 'overview', label: 'Overview section (heading and text)' },
  { key: 'design', label: 'Design tab' },
  { key: 'specs', label: 'Specifications tab' },
  { key: 'technologyTab', label: 'Technology tab' },
  { key: 'statsBar', label: 'Figures bar with brochure button' },
  { key: 'exterior', label: 'Exterior section' },
  { key: 'interior', label: 'Interior section' },
  { key: 'video', label: 'Video section' },
  { key: 'technology', label: 'Technology section (photo and text)' },
  { key: 'order', label: 'Order section at the bottom' },
] as const

export type VehicleBlockKey = (typeof VEHICLE_BLOCKS)[number]['key']
export type VehicleVisibility = Record<VehicleBlockKey, Visibility>

/** Admin field name, e.g. technologyTab → showTechnologyTab (column page_show_technology_tab). */
export const visibilityFieldName = (key: VehicleBlockKey) =>
  `show${key.charAt(0).toUpperCase()}${key.slice(1)}`

const VALUES = new Set<string>(VISIBILITY_OPTIONS.map((o) => o.value))

export function resolveVehicleVisibility(
  saved: Partial<Record<VehicleBlockKey, string | null>> | null | undefined,
): VehicleVisibility {
  const out = {} as VehicleVisibility
  for (const { key } of VEHICLE_BLOCKS) {
    const value = saved?.[key]
    out[key] = value && VALUES.has(value) ? (value as Visibility) : 'all'
  }
  return out
}

/**
 * Wrapper classes for a block (display: block). Written out in full so Tailwind
 * picks them up. "hidden" blocks are not rendered at all.
 */
export const BLOCK_CLASS: Record<Visibility, string> = {
  all: '',
  desktop: 'hidden lg:block',
  mobile: 'lg:hidden',
  hidden: 'hidden',
}

/** Same for flex items (the section bar links). */
export const FLEX_CLASS: Record<Visibility, string> = {
  all: 'flex',
  desktop: 'hidden lg:flex',
  mobile: 'flex lg:hidden',
  hidden: 'hidden',
}
