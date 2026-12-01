import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

import { Users } from '@/collections/Users'
import { Media } from '@/collections/Media'
import { Categories } from '@/collections/Categories'
import { Models } from '@/collections/Models'
import { Authors } from '@/collections/Authors'
import { BlogPosts } from '@/collections/BlogPosts'
import { Tags } from '@/collections/Tags'
import { Dealerships } from '@/collections/Dealerships'
import { QuoteRequests } from '@/collections/QuoteRequests'
import { ContactMessages } from '@/collections/ContactMessages'
import { Newsletter } from '@/collections/Newsletter'
import { TestDriveBookings } from '@/collections/TestDriveBookings'
import { AboutPage } from '@/globals/AboutPage'
import { ContactInfo } from '@/globals/ContactInfo'
import { SiteSettings } from '@/globals/SiteSettings'
import { HomePage } from '@/globals/HomePage'
import { ensureHomePageSchema } from '@/lib/ensureHomePageSchema'
import { cloudinaryAdapter } from '@/lib/cloudinaryStorage'
import sharp from 'sharp'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const trimTrailingSlash = (url: string) => url.replace(/\/+$/, '')

const isLocalhostURL = (url: string) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url)

const configuredServerURL = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
const vercelProductionURL = process.env.VERCEL_PROJECT_PRODUCTION_URL
const vercelDeploymentURL = process.env.VERCEL_URL

// `NEXT_PUBLIC_SERVER_URL` is often left pointing at localhost in Vercel envs.
// Prefer the deployment's own origin there so admin links and CSRF checks work.
const serverURL = trimTrailingSlash(
  configuredServerURL && !(process.env.VERCEL && isLocalhostURL(configuredServerURL))
    ? configuredServerURL
    : vercelProductionURL
      ? `https://${vercelProductionURL}`
      : vercelDeploymentURL
        ? `https://${vercelDeploymentURL}`
        : configuredServerURL || 'http://localhost:3000',
)

// Payload only accepts cookie auth when the browser's Origin is allowlisted.
// Without the deployed origin here, the admin UI silently loses its session
// (login appears to succeed, then every admin request is treated as anonymous).
const csrf = Array.from(
  new Set(
    [
      serverURL,
      configuredServerURL,
      vercelProductionURL && `https://${vercelProductionURL}`,
      vercelDeploymentURL && `https://${vercelDeploymentURL}`,
      ...(process.env.PAYLOAD_CSRF_ORIGINS?.split(',') ?? []),
    ]
      .map((origin) => origin?.trim())
      .filter((origin): origin is string => Boolean(origin))
      .map(trimTrailingSlash),
  ),
)

export default buildConfig({
  serverURL,
  csrf,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' | Innoson Motors Admin',
      icons: [{ rel: 'icon', url: '/favicon.ico' }],
    },
    components: {
      // Payload loads admin components by path; run `pnpm generate:importmap` after changing these.
      beforeDashboard: ['@/components/admin/Dashboard#default'],
    },
  },
  sharp,
  // Creates the Homepage tables on first start after deploy (no-op afterwards).
  onInit: ensureHomePageSchema,
  editor: lexicalEditor({}),
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    schemaName: 'payload', // ← add this
  }),
  collections: [
    Users,
    Media,
    Categories,
    Models,
    Authors,
    BlogPosts,
    Tags,
    Dealerships,
    QuoteRequests,
    ContactMessages,
    Newsletter,
    TestDriveBookings,
  ],
  globals: [HomePage, AboutPage, ContactInfo, SiteSettings],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  graphQL: {
    disable: true,
  },
  plugins: [
    cloudStoragePlugin({
      collections: {
        media: {
          adapter: cloudinaryAdapter(),
          disableLocalStorage: true,
          disablePayloadAccessControl: true,
        },
      },
    }),
  ],
})
