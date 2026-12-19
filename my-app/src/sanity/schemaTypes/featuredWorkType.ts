import {StarIcon} from '@sanity/icons/Star'
import {defineArrayMember, defineField, defineType} from 'sanity'

const FEATURED_MIN = 8
const FEATURED_MAX = 10

export const featuredWorkType = defineType({
  name: 'featuredWork',
  title: 'Featured work',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'projects',
      title: 'Featured projects',
      description: 'The home page grid, in this order. Publish 8 or 10 projects so every row stays full.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'project'}],
        }),
      ],
      validation: (rule) =>
        rule.min(FEATURED_MIN).max(FEATURED_MAX).custom((items) => {
          const list = (items ?? []) as Array<{_ref?: string}>
          if (!list.length) return true

          const refs = list.flatMap((item) => (item._ref ? [item._ref] : []))
          if (new Set(refs).size !== refs.length) {
            return 'Each project can only appear once.'
          }

          if (list.length % 2 !== 0) {
            return 'Use an even number of projects (8 or 10).'
          }

          return true
        }),
    }),
  ],
  preview: {
    prepare: () => ({title: 'Featured work'}),
  },
})
