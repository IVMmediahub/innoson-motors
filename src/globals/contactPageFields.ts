import type { Field } from 'payload'
import { CONTACT_DEFAULTS as D } from '@/lib/contact-content'

const text = (name: string, label: string, defaultValue: string, description?: string): Field => ({
  name,
  label,
  type: 'text',
  defaultValue,
  admin: description ? { description } : undefined,
})

const textarea = (name: string, label: string, defaultValue: string): Field => ({
  name,
  label,
  type: 'textarea',
  defaultValue,
})

/** Contact page text and banner photo. Numbers, email, address and social links are the fields above. */
export const contactPageContent: Field = {
  name: 'content',
  label: 'Contact page',
  type: 'group',
  admin: {
    description:
      'Headings, text and the banner photo on the Contact page. Phone numbers, email, address and social links are the fields above; showrooms are under Dealerships. Cleared text falls back to the original wording.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top banner',
          fields: [
            text('heroEyebrow', 'Small label', D.hero.eyebrow),
            text('heroHeading', 'Heading', D.hero.heading),
            textarea('heroText', 'Text', D.hero.text),
            {
              name: 'heroImage',
              label: 'Banner photo for computers',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'A wide photo, ideally 2752 × 920. Leave empty to keep the current photo.' },
            },
            {
              name: 'heroImageMobile',
              label: 'Banner photo for phones',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional. Ideally 1200 × 760. Without it, phones crop the computer photo.' },
            },
            text('heroImageAlt', 'Photo description (for screen readers and Google)', D.hero.imageAlt),
          ],
        },
        {
          label: 'Get in touch',
          fields: [
            text('getInTouchHeading', 'Heading', D.getInTouch.heading),
            textarea('getInTouchText', 'Text', D.getInTouch.text),
            {
              type: 'row',
              fields: [
                { ...(text('phonesLabel', 'Phones label', D.getInTouch.phonesLabel) as object), admin: { width: '33%' } } as Field,
                { ...(text('emailLabel', 'Email label', D.getInTouch.emailLabel) as object), admin: { width: '33%' } } as Field,
                { ...(text('addressLabel', 'Address label', D.getInTouch.addressLabel) as object), admin: { width: '34%' } } as Field,
              ],
            },
          ],
        },
        {
          label: 'Message form',
          fields: [
            text('formHeading', 'Heading', D.form.heading),
            text('formButtonLabel', 'Button text', D.form.buttonLabel),
            textarea('formNote', 'Small print under the button', D.form.note),
          ],
        },
        {
          label: 'Showrooms',
          description: 'The showroom and service-centre cards come from Dealerships. The first card is the factory, set here.',
          fields: [
            text('showroomsEyebrow', 'Small label', D.showrooms.eyebrow),
            text('showroomsHeading', 'Heading', D.showrooms.heading),
            {
              type: 'row',
              fields: [
                { ...(text('factoryKind', 'Factory card label', D.showrooms.factoryKind) as object), admin: { width: '50%' } } as Field,
                { ...(text('factoryCity', 'Factory city', D.showrooms.factoryCity) as object), admin: { width: '50%' } } as Field,
              ],
            },
            {
              type: 'row',
              fields: [
                { ...(text('factoryState', 'Factory state', D.showrooms.factoryState) as object), admin: { width: '50%' } } as Field,
                { ...(text('factoryPhone', 'Factory phone', D.showrooms.factoryPhone) as object), admin: { width: '50%' } } as Field,
              ],
            },
          ],
        },
        {
          label: 'Follow',
          fields: [text('followHeading', 'Heading above the social links', D.followHeading)],
        },
      ],
    },
  ],
}
