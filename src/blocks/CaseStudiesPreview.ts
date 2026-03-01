import type { Block } from 'payload'

export const CaseStudiesPreviewBlock: Block = {
  slug: 'caseStudiesPreview',
  labels: { singular: 'Case Studies Preview', plural: 'Case Studies Previews' },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: 'Section Title',
    },
    {
      name: 'subtitle',
      type: 'text',
      localized: true,
      label: 'Section Subtitle',
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 3,
      label: 'Number of case studies to show',
      admin: { description: 'Shows featured case studies. Default: 3' },
    },
  ],
}
