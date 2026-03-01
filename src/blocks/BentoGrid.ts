import type { Block } from 'payload'

export const BentoGridBlock: Block = {
  slug: 'bentoGrid',
  labels: { singular: 'Bento Grid', plural: 'Bento Grids' },
  fields: [
    {
      name: 'cards',
      type: 'array',
      label: 'Proof Cards',
      minRows: 1,
      maxRows: 8,
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'metric', type: 'text', localized: true, label: 'Key Metric (e.g. "50 people")' },
        { name: 'description', type: 'textarea', localized: true },
        {
          name: 'size',
          type: 'select',
          options: [
            { label: 'Small', value: 'sm' },
            { label: 'Medium', value: 'md' },
            { label: 'Large', value: 'lg' },
          ],
          defaultValue: 'md',
        },
        { name: 'icon', type: 'text', label: 'Icon name (Lucide)' },
      ],
    },
  ],
}
