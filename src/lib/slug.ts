import type { CollectionBeforeValidateHook } from 'payload'

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function autoSlugFrom(sourceField: string, slugField = 'slug'): CollectionBeforeValidateHook {
  return ({ data, operation, originalDoc }) => {
    if (!data) return data
    const record = data as Record<string, unknown>
    const typed = record[slugField]
    const source = record[sourceField]

    if (typeof typed === 'string' && typed.trim()) {
      // A typed slug is kept, but cleaned into a URL-safe form, so
      // "IVM LINK" is saved as "ivm-link" instead of breaking the page link.
      record[slugField] = slugify(typed) || (typeof source === 'string' ? slugify(source) : typed)
    } else if (typeof source === 'string' && source) {
      // An update that leaves the slug out keeps the saved one
      const saved = (originalDoc as Record<string, unknown> | undefined)?.[slugField]
      const keepSaved = operation === 'update' && !(slugField in record) && saved
      if (!keepSaved) record[slugField] = slugify(source)
    }

    return data
  }
}
