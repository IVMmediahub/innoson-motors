import type { Field } from 'payload'
import {
  VEHICLE_LABEL_ADMIN,
  VEHICLE_LABEL_DEFAULTS,
  labelFieldName,
} from '../lib/vehicle-page-labels'
import { VEHICLE_BLOCKS, VISIBILITY_OPTIONS, visibilityFieldName } from '../lib/vehicle-page-visibility'

/**
 * "Vehicle page" fields on Models: every picture and piece of text on a vehicle's page.
 *
 * Everything here is optional. An empty field keeps what the page shows today (the bundled
 * copy and photos for the Caris and G80, and copy built from the other fields for the rest),
 * so editors can change one thing at a time.
 */

const KEEP = 'Leave empty to keep what the page shows now.'

const image = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  admin: { description: `${description} ${KEEP}` },
})

const text = (name: string, label: string, description = KEEP): Field => ({
  name,
  label,
  type: 'text',
  admin: { description },
})

const textarea = (name: string, label: string, description = KEEP): Field => ({
  name,
  label,
  type: 'textarea',
  admin: { description },
})

const stats = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'array',
  maxRows: 3,
  labels: { singular: 'Number', plural: 'Numbers' },
  admin: { description: `${description} ${KEEP}` },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'value', label: 'Value (e.g. 3.0L)', type: 'text', required: true, admin: { width: '40%' } },
        { name: 'label', label: 'Caption (e.g. Engine)', type: 'text', required: true, admin: { width: '60%' } },
      ],
    },
  ],
})

const features = (name: string, label: string, description: string, maxRows: number): Field => ({
  name,
  label,
  type: 'array',
  maxRows,
  labels: { singular: 'Item', plural: 'Items' },
  admin: { description: `${description} ${KEEP}`, initCollapsed: true },
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'body', label: 'Text', type: 'textarea' },
  ],
})

/** Exterior and interior: a big photo with a heading, then smaller captioned photos. */
const gallerySection = (prefix: 'exterior' | 'interior', what: string): Field[] => [
  text(`${prefix}Eyebrow`, 'Small label', `Shown above the heading, e.g. "${what} design". ${KEEP}`),
  text(`${prefix}Heading`, 'Heading', KEEP),
  {
    name: `${prefix}Style`,
    label: 'Style',
    type: 'select',
    options: [
      { label: 'Photo (white text over the photo)', value: 'photo' },
      { label: 'Studio (dark heading above a photo on a white background)', value: 'studio' },
    ],
    admin: {
      description: `Use "Studio" for photos of the car on a white background. ${KEEP}`,
    },
  },
  image(
    `${prefix}Image`,
    'Big photo for computers (landscape)',
    'A wide photo, ideally 2560 × 1280 (2:1).',
  ),
  image(
    `${prefix}ImageMobile`,
    'Big photo for phones (square)',
    'Optional. Ideally 1200 × 1200, with the subject in the upper half (the heading sits at the bottom). Without it, phones crop the computer photo.',
  ),
  {
    name: `${prefix}CardShape`,
    label: 'Small photos shape',
    type: 'select',
    options: [
      { label: 'Portrait (4:5) – close-ups, 2–3 per row', value: 'portrait' },
      { label: 'Landscape – wide photos, side by side', value: 'landscape' },
    ],
    admin: { description: KEEP },
  },
  {
    name: `${prefix}Photos`,
    label: 'Small photos',
    type: 'array',
    maxRows: 6,
    labels: { singular: 'Photo', plural: 'Photos' },
    admin: {
      initCollapsed: true,
      description: `Shown under the big photo, each with a caption. Portrait photos: ideally 1200 × 1500. ${KEEP}`,
    },
    fields: [
      { name: 'image', label: 'Photo', type: 'upload', relationTo: 'media', required: true },
      { name: 'caption', label: 'Caption', type: 'text', required: true },
    ],
  },
]

export const modelPageFields: Field = {
  name: 'page',
  label: 'Vehicle page',
  type: 'group',
  admin: {
    description:
      'Everything on this vehicle’s page and its card on the Vehicles page. Every field is optional: empty fields keep what the page shows now. Changes appear after you Publish.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top banner',
          description:
            'The photo, layout and phone photo of the top banner are set above (Hero layout, Hero image, Hero image for phones).',
          fields: [
            text('heroEyebrow', 'Small label', `Above the vehicle name, e.g. "SUV · The flagship Nigerian SUV". ${KEEP}`),
            textarea('heroDescription', 'Text under the name'),
            stats('heroStats', 'Numbers', 'Up to 3, e.g. 3.0L / Engine.'),
          ],
        },
        {
          label: 'Vehicles list card',
          fields: [
            image(
              'cardImage',
              'Card photo',
              'The picture on this vehicle’s card on the Vehicles page and in the homepage car carousel. Ideally a transparent PNG of the car, about 1200 px wide. Without it, the card uses the Hero image.',
            ),
          ],
        },
        {
          label: 'Overview & colours',
          fields: [
            text('overviewHeading', 'Overview heading'),
            textarea(
              'overviewBody',
              'Overview text',
              `Leave a blank line between paragraphs. ${KEEP}`,
            ),
            image(
              'colourPreview',
              'Colours section photo',
              'Shown in the colours section when the chosen colour has no photo of its own (colour photos are set under "Color / trim options").',
            ),
            features(
              'designFeatures',
              'Design features',
              'The feature list under the overview. Overrides "Feature highlights" on this page.',
              10,
            ),
            stats('statsBar', 'Numbers bar', 'The row of 3 numbers (e.g. Body type, Seats, Length).'),
            {
              name: 'specs',
              label: 'Specifications table',
              type: 'array',
              maxRows: 14,
              labels: { singular: 'Row', plural: 'Rows' },
              admin: {
                initCollapsed: true,
                description: `The specifications table on this page, in this order. ${KEEP}`,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: 'Name (e.g. Engine)', type: 'text', required: true, admin: { width: '40%' } },
                    { name: 'value', label: 'Value (e.g. 3.0L V6 petrol)', type: 'text', required: true, admin: { width: '60%' } },
                  ],
                },
              ],
            },
          ],
        },
        { label: 'Exterior', fields: gallerySection('exterior', 'Exterior') },
        { label: 'Interior', fields: gallerySection('interior', 'Interior') },
        {
          label: 'Video',
          fields: [
            text('videoEyebrow', 'Small label'),
            text('videoHeading', 'Heading'),
            text(
              'videoUrl',
              'Video link (.mp4)',
              `The web address of an .mp4 file, e.g. uploaded to Cloudinary. Keep it under about 15 MB. ${KEEP}`,
            ),
            image('videoPoster', 'Still image before the video plays', 'A wide photo, ideally 2560 × 1440.'),
          ],
        },
        {
          label: 'Technology',
          fields: [
            text('technologyHeading', 'Heading'),
            textarea('technologyBody', 'Text'),
            image('technologyImage', 'Photo', 'Ideally 1360 × 920.'),
            features('technologyFeatures', 'Technology features', 'The list next to the photo.', 6),
          ],
        },
        {
          label: 'Closing banner',
          fields: [
            text('ctaHeading', 'Heading', `e.g. "Own the IVM G80". ${KEEP}`),
            textarea('ctaBody', 'Text'),
          ],
        },
        {
          label: 'Labels & buttons',
          description:
            'Section names, small headings and button text on this vehicle’s page. Each field shows today’s text in grey; leave it empty to keep that text.',
          fields: VEHICLE_LABEL_ADMIN.map(
            (group): Field => ({
              type: 'collapsible',
              label: group.heading,
              admin: { initCollapsed: false },
              fields: group.fields.map(
                ({ key, label }): Field => ({
                  name: labelFieldName(key),
                  label,
                  type: 'text',
                  admin: { placeholder: VEHICLE_LABEL_DEFAULTS[key] },
                }),
              ),
            }),
          ),
        },
        {
          label: 'Show / hide sections',
          description:
            'Choose which screens each part of this vehicle’s page appears on. Desktop means screens 1024px wide or more (laptops and desktops); Mobile & tablet means anything narrower. Hiding a section also hides its link in the section bar.',
          fields: VEHICLE_BLOCKS.map(
            ({ key, label }): Field => ({
              name: visibilityFieldName(key),
              label,
              type: 'select',
              defaultValue: 'all',
              options: VISIBILITY_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
              admin: { isClearable: false, width: '50%' },
            }),
          ),
        },
      ],
    },
  ],
}
