import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    description: 'Global site configuration: title, social links, navigation, footer.',
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'siteTitle',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: 'Fábio',
      label: 'Site Title',
    },
    {
      name: 'siteDescription',
      type: 'textarea',
      localized: true,
      label: 'Site Description (default meta)',
    },
    {
      name: 'socialLinks',
      type: 'group',
      label: 'Social Links',
      fields: [
        { name: 'linkedin', type: 'text', label: 'LinkedIn URL' },
        { name: 'github', type: 'text', label: 'GitHub URL' },
        { name: 'email', type: 'email', label: 'Contact Email' },
        { name: 'twitter', type: 'text', label: 'X / Twitter URL' },
      ],
    },
    {
      name: 'navigation',
      type: 'array',
      label: 'Main Navigation',
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'href', type: 'text', required: true },
        { name: 'external', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'footer',
      type: 'group',
      label: 'Footer',
      fields: [
        { name: 'copyright', type: 'text', localized: true },
        {
          name: 'links',
          type: 'array',
          label: 'Footer Links',
          fields: [
            { name: 'label', type: 'text', required: true, localized: true },
            { name: 'href', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'favicon',
      type: 'upload',
      relationTo: 'media',
      label: 'Favicon',
      admin: { position: 'sidebar' },
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default OG Image',
      admin: {
        position: 'sidebar',
        description: 'Used when page has no specific OG image',
      },
    },
  ],
}
