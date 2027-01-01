import {DocumentIcon} from '@sanity/icons/Document'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const projectType = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  icon: DocumentIcon,
  orderings: [
    {
      title: 'Custom order',
      name: 'sortAsc',
      by: [{field: 'sort', direction: 'asc'}, {field: 'year', direction: 'desc'}],
    },
    {
      title: 'Year, newest first',
      name: 'yearDesc',
      by: [{field: 'year', direction: 'desc'}, {field: 'title', direction: 'asc'}],
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Project title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Project type',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pageType',
      title: 'Detail page layout',
      description: 'Choose the case study layout used for this project.',
      type: 'string',
      options: {
        list: [
          {title: 'Design project', value: 'design'},
          {title: 'Web project', value: 'web'},
        ],
        layout: 'radio',
      },
      initialValue: 'design',
    }),
    defineField({name: 'role', type: 'string'}),
    defineField({
      name: 'year',
      type: 'number',
      validation: (rule) => rule.required().integer().min(1900).max(2200),
    }),
    defineField({name: 'designer', type: 'string'}),
    defineField({name: 'contribution', title: 'Role / Contributions', type: 'text', rows: 2}),
    defineField({
      name: 'nextProject',
      title: 'Next project',
      type: 'reference',
      to: [{type: 'project'}],
    }),
    defineField({
      name: 'prototypeUrl',
      title: 'Figma prototype URL',
      description: 'Optional public Figma prototype or design URL shown on the project page.',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'software',
      title: 'Software used',
      description: 'List the apps used on this project. Recognized software displays its brand icon.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'summary', type: 'text', rows: 3}),
    defineField({name: 'body', title: 'Case study introduction', type: 'text', rows: 6}),
    defineField({
      name: 'cover',
      title: 'Index cover',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
    }),
    defineField({
      name: 'hero',
      title: 'Case study hero image',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
    }),
    defineField({
      name: 'devices',
      title: 'Device mockups',
      description: 'Device mockups count toward the 15 project-image limit.',
      type: 'array',
      of: [defineArrayMember({type: 'projectDevice'})],
      validation: (rule) =>
        rule.max(15).custom((devices, context) => {
          const gallery = context.document?.gallery
          const deviceCount = Array.isArray(devices) ? devices.length : 0
          const galleryCount = Array.isArray(gallery) ? gallery.length : 0
          return deviceCount + galleryCount <= 15 || 'A project can have at most 15 gallery and device images.'
        }),
    }),
    defineField({
      name: 'video',
      title: 'Main video',
      description: 'First of up to two videos for this project.',
      type: 'projectVideo',
    }),
    defineField({
      name: 'shortVideo',
      title: 'Short-form video',
      description: 'Second optional video for this project.',
      type: 'projectVideo',
    }),
    defineField({
      name: 'gallery',
      title: 'Project images',
      description: 'Add up to 15 gallery and device images combined.',
      type: 'array',
      of: [defineArrayMember({type: 'projectGalleryItem'})],
      validation: (rule) =>
        rule.max(15).custom((gallery, context) => {
          const devices = context.document?.devices
          const galleryCount = Array.isArray(gallery) ? gallery.length : 0
          const deviceCount = Array.isArray(devices) ? devices.length : 0
          return galleryCount + deviceCount <= 15 || 'A project can have at most 15 gallery and device images.'
        }),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      description: 'Local fallback only. The home page uses the Featured work list.',
      initialValue: false,
    }),
    defineField({name: 'moreWork', title: 'Show in related projects', type: 'boolean'}),
    defineField({
      name: 'sort',
      title: 'Manual sort order',
      description: 'Optional; lower numbers appear first.',
      type: 'number',
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'cover'},
  },
})
