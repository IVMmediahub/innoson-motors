// src/app/api/import-wordpress/route.ts
import type { NextRequest } from 'next/server'
import { fail, ok } from '@/lib/response'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { hasRole } from '@/access/isAdmin'
import { importWordPressPage } from '@/lib/wordpress-import/import'

// Each call downloads several posts and their images, which can take a while.
export const maxDuration = 300

/**
 * POST /api/import-wordpress?page=1&perPage=5&dryRun=1
 * POST /api/import-wordpress?slug=<wordpress-slug>&replaceDraft=1
 * Admins only (uses the admin login cookie). Copies one page of posts from the
 * old WordPress newsroom into Blog Posts as drafts, with their images in the
 * Media library. Posts whose slug already exists are skipped, so it is safe to
 * re-run a page. `dryRun=1` reports what would happen without saving anything.
 * `slug` imports a single post; with `replaceDraft=1` an existing *draft* with
 * that slug is deleted and imported again (published posts are never replaced).
 */
export async function POST(req: NextRequest) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!hasRole(user, 'admin')) {
    return fail('Admins only. Sign in to /admin first.', 401)
  }

  const params = req.nextUrl.searchParams
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
  const perPage = Math.min(20, Math.max(1, Number.parseInt(params.get('perPage') ?? '5', 10) || 5))
  const dryRun = params.get('dryRun') === '1'
  const slug = params.get('slug')?.trim() || undefined
  const replaceDraft = params.get('replaceDraft') === '1'

  try {
    return ok(await importWordPressPage(payload, { page, perPage, dryRun, slug, replaceDraft }))
  } catch (err) {
    console.error('POST /api/import-wordpress failed:', err)
    return fail(`Import failed: ${(err as Error).message}`, 502)
  }
}
