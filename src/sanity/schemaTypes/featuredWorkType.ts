import {StarIcon} from '@sanity/icons/Star'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const featuredWorkType = defineType({
  name: 'featuredWork',
  title: 'Featured work',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'projects',
      title: 'Featured projects',
      description: 'The home page grid, in this order. Add, remove, or drag projects to change the homepage. An odd last row is fine.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'project'}],
        }),
      ],
      validation: (rule) =>
        rule.custom((items) => {
          const list = (items ?? []) as Array<{_ref?: string}>
          if (!list.length) return true

          const refs = list.flatMap((item) => (item._ref ? [item._ref] : []))
          if (new Set(refs).size !== refs.length) {
            return 'Each project can only appear once.'
          }

          return true
        }),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Featured work'}),
  },
})
