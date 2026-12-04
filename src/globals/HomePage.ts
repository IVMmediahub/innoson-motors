import type { Field, GlobalAfterChangeHook, GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access/isAdmin'
import { revalidateAllFor, REVALIDATE_TAGS } from '@/lib/revalidate'
import { HOME_DEFAULTS as D, type HomeLink } from '@/lib/home-content'

/**
 * "Homepage" in the admin (Content → Homepage).
 *
 * Every section of the front page is editable here. Defaults are the copy the site shipped with
 * (src/lib/home-content.ts). Any text left empty, or image not chosen, falls back to that default,
 * so editors can change one thing at a time without breaking the page.
 */

const KEEP_DEFAULT_IMAGE = 'Leave empty to keep the current image.'

const FOCUS_OPTIONS = [
  { label: 'Centre', value: 'center' },
  { label: 'Top', value: 'top' },
  { label: 'Bottom', value: 'bottom' },
  { label: 'Left', value: 'left' },
  { label: 'Right', value: 'right' },
]

const show = (what: string): Field => ({
  name: 'show',
  type: 'checkbox',
  label: `Show the ${what} section`,
  defaultValue: true,
})

const image = (name: string, label: string, description = KEEP_DEFAULT_IMAGE): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  admin: { description },
})

const button = (name: string, label: string, def: HomeLink): Field => ({
  name,
  label,
  type: 'group',
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', label: 'Button text', type: 'text', defaultValue: def.label, admin: { width: '50%' } },
        {
          name: 'href',
          label: 'Button link',
          type: 'text',
          defaultValue: def.href,
          admin: {
            width: '50%',
            description: 'A page on this site such as /vehicles, or a full web address.',
          },
        },
      ],
    },
  ],
})

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: {
    group: 'Content',
    description:
      'Everything on the front page. Changes appear on the live site within about a minute of saving. Empty fields fall back to the original text or image.',
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: {
    afterChange: [
      revalidateAllFor([REVALIDATE_TAGS.homePage, REVALIDATE_TAGS.home], ['/']) as unknown as GlobalAfterChangeHook,
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'hero',
          label: 'Top banner',
          description: 'The full-screen slides at the very top of the page.',
          fields: [
            {
              name: 'slides',
              label: 'Slides',
              type: 'array',
              minRows: 1,
              maxRows: 6,
              labels: { singular: 'Slide', plural: 'Slides' },
              admin: { initCollapsed: true },
              defaultValue: D.hero.slides.map(({ eyebrow, title, alt }) => ({ eyebrow, title, alt })),
              fields: [
                { name: 'eyebrow', label: 'Small text above the headline', type: 'text', required: true },
                { name: 'title', label: 'Headline', type: 'text', required: true },
                image(
                  'image',
                  'Desktop photo (landscape)',
                  'Shown on computers, laptops and sideways phones. Use a wide photo, ideally 2560 × 1440 (16:9), at least 1920 px wide. Leave empty to keep the current photo.',
                ),
                image(
                  'mobileImage',
                  'Mobile photo (portrait)',
                  'Shown on phones and tablets held upright. Use a tall photo, ideally 1080 × 1920 (9:16) or 1080 × 1350 (4:5), with the car in the lower half so the headline has sky behind it. Leave empty to use the desktop photo on phones too.',
                ),
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'focus',
                      label: 'Desktop: keep in view when cropped',
                      type: 'select',
                      defaultValue: 'center',
                      options: FOCUS_OPTIONS,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileFocus',
                      label: 'Mobile: keep in view when cropped',
                      type: 'select',
                      defaultValue: 'center',
                      options: FOCUS_OPTIONS,
                      admin: {
                        width: '50%',
                        description: 'Useful when there is no mobile photo: pick the side of the desktop photo where the car is.',
                      },
                    },
                  ],
                },
                { name: 'alt', label: 'Photo description (for screen readers and Google)', type: 'text' },
              ],
            },
            button('primaryButton', 'First button', D.hero.primaryButton),
            button('secondaryButton', 'Second button', D.hero.secondaryButton),
          ],
        },
        {
          name: 'video',
          label: 'Brand video',
          fields: [
            show('brand video'),
            {
              name: 'videoUrl',
              label: 'Video link (.mp4)',
              type: 'text',
              defaultValue: D.video.videoUrl,
              admin: {
                description:
                  'Paste the web address of an .mp4 file, for example one uploaded to Cloudinary. Keep it under about 15 MB so the page stays fast. Leave as it is to keep the current video.',
              },
            },
            image('poster', 'Still image shown before the video plays'),
          ],
        },
        {
          name: 'offer',
          label: 'Special offer',
          fields: [
            show('special offer'),
            { name: 'label', label: 'Small label', type: 'text', defaultValue: D.offer.label },
            { name: 'title', label: 'Headline', type: 'text', defaultValue: D.offer.title },
            { name: 'description', label: 'Description', type: 'textarea', defaultValue: D.offer.description },
            {
              type: 'row',
              fields: [
                { name: 'priceLabel', label: 'Text above the price', type: 'text', defaultValue: D.offer.priceLabel, admin: { width: '50%' } },
                { name: 'price', label: 'Price', type: 'text', defaultValue: D.offer.price, admin: { width: '50%' } },
              ],
            },
            image('image', 'Background photo'),
            button('primaryButton', 'First button', D.offer.primaryButton),
            button('secondaryButton', 'Second button', D.offer.secondaryButton),
          ],
        },
        {
          name: 'models',
          label: 'Car models',
          description:
            'The vehicles in this carousel come from Vehicles: tick "Featured" on a vehicle to show it here.',
          fields: [
            { name: 'heading', label: 'Headline', type: 'text', defaultValue: D.models.heading },
            { name: 'text', label: 'Text under the headline', type: 'text', defaultValue: D.models.text },
            button('button', 'Button', D.models.button),
          ],
        },
        {
          name: 'madeInNigeria',
          label: 'Made in Nigeria',
          fields: [
            show('Made in Nigeria'),
            { name: 'eyebrow', label: 'Small label', type: 'text', defaultValue: D.madeInNigeria.eyebrow },
            { name: 'heading', label: 'Headline', type: 'text', defaultValue: D.madeInNigeria.heading },
            { name: 'text', label: 'Paragraph', type: 'textarea', defaultValue: D.madeInNigeria.text },
            image('image', 'Photo'),
            { name: 'imageAlt', label: 'Photo description', type: 'text', defaultValue: D.madeInNigeria.imageAlt },
            {
              name: 'stats',
              label: 'Numbers',
              type: 'array',
              maxRows: 4,
              labels: { singular: 'Number', plural: 'Numbers' },
              admin: {
                description:
                  'Up to 4. Numbers like 2007 or 7+ roll up like a counter; anything else (e.g. CNG) is shown as plain text.',
              },
              defaultValue: D.madeInNigeria.stats,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: 'Number or word', type: 'text', required: true, admin: { width: '30%' } },
                    { name: 'label', label: 'Caption', type: 'text', required: true, admin: { width: '40%' } },
                    { name: 'shortLabel', label: 'Short caption for phones (optional)', type: 'text', admin: { width: '30%' } },
                  ],
                },
              ],
            },
            button('button', 'Button', D.madeInNigeria.button),
          ],
        },
        {
          name: 'whatsNew',
          label: 'What’s new',
          fields: [
            show('What’s new'),
            { name: 'heading', label: 'Headline', type: 'text', defaultValue: D.whatsNew.heading },
            { name: 'buttonLabel', label: 'Button text on each tile', type: 'text', defaultValue: D.whatsNew.buttonLabel },
            {
              name: 'items',
              label: 'Tiles',
              type: 'array',
              maxRows: 8,
              labels: { singular: 'Tile', plural: 'Tiles' },
              admin: { initCollapsed: true },
              defaultValue: D.whatsNew.items.map(({ title, description, shortDescription, href }) => ({
                title,
                description,
                shortDescription,
                href,
              })),
              fields: [
                { name: 'title', label: 'Title', type: 'text', required: true },
                { name: 'description', label: 'Description', type: 'text', required: true },
                { name: 'shortDescription', label: 'Shorter description for phones (optional)', type: 'text' },
                image('image', 'Photo', 'Portrait-friendly photo. Leave empty to keep the current photo.'),
                { name: 'href', label: 'Link', type: 'text', defaultValue: '/vehicles' },
              ],
            },
          ],
        },
        {
          name: 'financing',
          label: 'Financing',
          fields: [
            show('financing'),
            { name: 'eyebrow', label: 'Small label', type: 'text', defaultValue: D.financing.eyebrow },
            { name: 'heading', label: 'Headline', type: 'text', defaultValue: D.financing.heading },
            { name: 'text', label: 'Paragraph', type: 'textarea', defaultValue: D.financing.text },
            image('image', 'Photo'),
            { name: 'imageAlt', label: 'Photo description', type: 'text', defaultValue: D.financing.imageAlt },
            button('primaryButton', 'First button', D.financing.primaryButton),
            button('secondaryButton', 'Second button', D.financing.secondaryButton),
          ],
        },
        {
          name: 'app',
          label: 'IVM App',
          fields: [
            show('IVM App'),
            {
              type: 'row',
              fields: [
                { name: 'eyebrow', label: 'Small label', type: 'text', defaultValue: D.app.eyebrow, admin: { width: '50%' } },
                {
                  name: 'badge',
                  label: 'Badge',
                  type: 'text',
                  defaultValue: D.app.badge,
                  admin: { width: '50%', description: 'Clear it to hide the badge.' },
                },
              ],
            },
            { name: 'heading', label: 'Headline', type: 'text', defaultValue: D.app.heading },
            { name: 'text', label: 'Paragraph', type: 'textarea', defaultValue: D.app.text },
            {
              name: 'features',
              label: 'Feature pills',
              type: 'array',
              maxRows: 8,
              labels: { singular: 'Feature', plural: 'Features' },
              defaultValue: D.app.features,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: 'Text', type: 'text', required: true, admin: { width: '60%' } },
                    {
                      name: 'icon',
                      label: 'Icon',
                      type: 'select',
                      defaultValue: 'service',
                      options: [
                        { label: 'Service', value: 'service' },
                        { label: 'Warranty', value: 'warranty' },
                        { label: 'Manual', value: 'manual' },
                        { label: 'Dealer', value: 'dealer' },
                      ],
                      admin: { width: '40%' },
                    },
                  ],
                },
              ],
            },
            { name: 'storeCaption', label: 'Text on the app store badges', type: 'text', defaultValue: D.app.storeCaption },
            image('background', 'Background photo'),
            image('phones', 'Phones image'),
          ],
        },
      ],
    },
  ],
}
