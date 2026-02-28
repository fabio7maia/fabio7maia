import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

const isAdmin = ({ req: { user } }: { req: { user: unknown } }) => Boolean(user)

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  admin: {
    useAsTitle: 'title',
    description: 'Client case studies with challenge / solution / results.',
    defaultColumns: ['title', 'client', 'sector', 'featured', 'status', 'updatedAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true
      return { status: { equals: 'published' } }
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'URL-friendly identifier',
      },
    },
    {
      name: 'client',
      type: 'text',
      required: true,
      label: 'Client Name',
    },
    {
      name: 'sector',
      type: 'select',
      required: true,
      options: [
        { label: 'Banking', value: 'banking' },
        { label: 'Digital Transformation', value: 'digital-transformation' },
        { label: 'Manufacturing', value: 'manufacturing' },
        { label: 'AI Research', value: 'ai-research' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'challenge',
      type: 'richText',
      localized: true,
      label: 'Challenge',
      editor: lexicalEditor({}),
    },
    {
      name: 'solution',
      type: 'richText',
      localized: true,
      label: 'Solution',
      editor: lexicalEditor({}),
    },
    {
      name: 'results',
      type: 'richText',
      localized: true,
      label: 'Results',
      editor: lexicalEditor({}),
    },
    {
      name: 'metrics',
      type: 'array',
      label: 'Key Metrics',
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'value', type: 'text', required: true },
        { name: 'suffix', type: 'text', label: 'Unit/Suffix (e.g. "%", "people")' },
      ],
    },
    {
      name: 'techStack',
      type: 'array',
      label: 'Tech Stack',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Cover Image',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Featured on homepage',
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      defaultValue: 'draft',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'meta',
      type: 'group',
      label: 'SEO',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'title', type: 'text', localized: true, label: 'Meta Title' },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: 'Meta Description',
        },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'OG Image' },
      ],
    },
  ],
  timestamps: true,
}
