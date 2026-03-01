import type { Block } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

export const AboutBlock: Block = {
  slug: 'about',
  labels: { singular: 'About', plural: 'About Sections' },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: 'Section Title',
    },
    {
      name: 'bio',
      type: 'richText',
      localized: true,
      label: 'Professional Bio',
      editor: lexicalEditor({}),
    },
    {
      name: 'metrics',
      type: 'array',
      label: 'Key Numbers',
      fields: [
        { name: 'value', type: 'text', required: true, label: 'Value (e.g. "10+")' },
        { name: 'label', type: 'text', required: true, localized: true },
      ],
    },
  ],
}
