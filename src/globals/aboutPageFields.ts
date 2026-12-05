import type { Field } from 'payload'
import { ABOUT_DEFAULTS as D } from '@/lib/about-content'

/**
 * About page content fields. Text fields start with the page's current copy, so editors
 * see what is live; anything cleared falls back to that copy. Photos are optional.
 */

const KEEP_PHOTO = 'Leave empty to keep the current photo.'
const PARAS = 'Leave a blank line between paragraphs.'

const text = (name: string, label: string, defaultValue: string, description?: string): Field => ({
  name,
  label,
  type: 'text',
  defaultValue,
  admin: description ? { description } : undefined,
})

const textarea = (name: string, label: string, defaultValue: string, description?: string): Field => ({
  name,
  label,
  type: 'textarea',
  defaultValue,
  admin: description ? { description } : undefined,
})

const photo = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  admin: { description: `${description} ${KEEP_PHOTO}` },
})

const link = (name: string, label: string, def: { label: string; href: string }): Field => ({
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
          admin: { width: '50%', description: 'A page on this site such as /vehicles, or a full web address.' },
        },
      ],
    },
  ],
})

export const aboutPageContent: Field = {
  name: 'content',
  label: 'About page',
  type: 'group',
  admin: {
    description:
      'Everything on the About page. Changes appear on the live site within about a minute of saving. Cleared text falls back to the original wording.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top banner',
          fields: [
            text('heroEyebrow', 'Small label', D.hero.eyebrow),
            text('heroHeadline', 'Headline', D.hero.headline),
            textarea('heroText', 'Text under the headline', D.hero.text),
            photo('heroImage', 'Photo for computers', 'A wide photo, ideally 2880 × 1440.'),
            photo('heroImageMobile', 'Photo for phones', 'Optional. A tall photo, ideally 1080 × 1350, with the subject in the upper half.'),
          ],
        },
        {
          label: 'Numbers',
          fields: [
            {
              name: 'stats',
              label: 'Numbers',
              type: 'array',
              maxRows: 4,
              labels: { singular: 'Number', plural: 'Numbers' },
              defaultValue: D.stats,
              admin: { description: 'Up to 4. Numbers like 2007 or 7+ roll up like a counter.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: 'Number', type: 'text', required: true, admin: { width: '35%' } },
                    { name: 'label', label: 'Caption', type: 'text', required: true, admin: { width: '65%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Chairman',
          fields: [
            text('chairmanEyebrow', 'Small label', D.chairman.eyebrow),
            text('chairmanHeading', 'Heading', D.chairman.heading),
            textarea('chairmanText', 'Text', D.chairman.text),
            text('chairmanName', 'Name', D.chairman.name),
            text('chairmanTitle', 'Title', D.chairman.title),
            photo('chairmanPoster', 'Video cover photo', 'A wide photo, ideally 1440 × 920.'),
            text(
              'chairmanVideoUrl',
              'Video link (.mp4)',
              D.chairman.videoUrl,
              'The web address of an .mp4 file, for example one uploaded to Cloudinary. Keep it under about 30 MB.',
            ),
          ],
        },
        {
          label: 'Our story',
          fields: [
            text('storyEyebrow', 'Small label', D.story.eyebrow),
            text('storyHeading', 'Heading', D.story.heading),
            text('storyBeginningHeading', 'Left column heading', D.story.beginningHeading),
            textarea('storyBeginning', 'Left column text', D.story.beginning.join('\n\n'), PARAS),
            text('storyPresentHeading', 'Right column heading', D.story.presentHeading),
            textarea('storyPresent', 'Right column text', D.story.present.join('\n\n'), PARAS),
            textarea('storyQuote', 'Quote', D.story.quote),
          ],
        },
        {
          label: 'Why we exist',
          fields: [
            text('whyEyebrow', 'Small label', D.why.eyebrow),
            textarea('whyHeading', 'Statement', D.why.heading),
            photo('whyImage', 'Photo for computers', 'A wide photo, ideally 2752 × 1200.'),
            photo('whyImageMobile', 'Photo for phones', 'Optional. Ideally 1080 × 1260, subject in the upper half.'),
          ],
        },
        {
          label: 'Mission & vision',
          fields: [
            text('pillarsEyebrow', 'Small label', D.pillars.eyebrow),
            text('pillarsHeading', 'Heading', D.pillars.heading),
            {
              name: 'pillars',
              label: 'Cards',
              type: 'array',
              maxRows: 4,
              labels: { singular: 'Card', plural: 'Cards' },
              defaultValue: D.pillars.items,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', label: 'Title', type: 'text', required: true, admin: { width: '60%' } },
                    {
                      name: 'icon',
                      label: 'Icon',
                      type: 'select',
                      defaultValue: 'globe',
                      options: [
                        { label: 'Globe', value: 'globe' },
                        { label: 'Eye', value: 'eye' },
                        { label: 'Shield', value: 'shield' },
                      ],
                      admin: { width: '40%' },
                    },
                  ],
                },
                { name: 'body', label: 'Text', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Milestones',
          fields: [
            text('milestonesEyebrow', 'Small label', D.milestones.eyebrow),
            text('milestonesHeading', 'Heading', D.milestones.heading),
            {
              name: 'milestones',
              label: 'Milestones',
              type: 'array',
              maxRows: 40,
              labels: { singular: 'Milestone', plural: 'Milestones' },
              defaultValue: D.milestones.items,
              admin: { initCollapsed: true, description: 'Shown left to right in this order.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'year', label: 'Year', type: 'text', required: true, admin: { width: '25%' } },
                    { name: 'title', label: 'Title', type: 'text', required: true, admin: { width: '75%' } },
                  ],
                },
                { name: 'body', label: 'Text', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Closing banner',
          fields: [
            text('ctaHeading', 'Heading', D.cta.heading),
            textarea('ctaText', 'Text', D.cta.text),
            link('ctaPrimary', 'First button', D.cta.primaryButton),
            link('ctaSecondary', 'Second button', D.cta.secondaryButton),
          ],
        },
      ],
    },
  ],
}
