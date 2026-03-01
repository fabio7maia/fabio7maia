import type { CollectionConfig } from 'payload'
import { HeroBlock } from '../blocks/Hero'
import { BentoGridBlock } from '../blocks/BentoGrid'
import { TextBlock } from '../blocks/TextBlock'
import { CaseStudiesPreviewBlock } from '../blocks/CaseStudiesPreview'
import { AboutBlock } from '../blocks/AboutBlock'
import { ContactBlock } from '../blocks/ContactBlock'

const isAdmin = ({ req: { user } }: { req: { user: unknown } }) => Boolean(user)

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    description: 'Site pages with block-based content.',
    defaultColumns: ['title', 'slug', 'status', 'updatedAt'],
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
        description: 'URL-friendly identifier (e.g. "home", "about")',
      },
    },
    {
      name: 'content',
      type: 'blocks',
      localized: true,
      blocks: [
        HeroBlock,
        BentoGridBlock,
        TextBlock,
        CaseStudiesPreviewBlock,
        AboutBlock,
        ContactBlock,
      ],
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
          admin: { description: 'Max 160 chars' },
        },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'OG Image' },
      ],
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
  ],
  timestamps: true,
}
