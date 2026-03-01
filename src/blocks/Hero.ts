import type { Block } from 'payload'

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
      localized: true,
      label: 'Headline',
    },
    {
      name: 'subheadline',
      type: 'text',
      localized: true,
      label: 'Subheadline / Tagline',
    },
    {
      name: 'ctaPrimary',
      type: 'group',
      label: 'Primary CTA',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'href', type: 'text' },
      ],
    },
    {
      name: 'ctaSecondary',
      type: 'group',
      label: 'Secondary CTA',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'href', type: 'text' },
      ],
    },
  ],
}
