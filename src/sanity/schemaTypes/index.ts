import { type SchemaTypeDefinition } from 'sanity'

import {blockContentType} from './blockContentType'
import {categoryType} from './categoryType'
import {postType} from './postType'
import {authorType} from './authorType'
import {projectCategoryType} from './projectCategoryType'
import {archiveItemType} from './archiveItemType'
import {journalGalleryItemType} from './journalGalleryItemType'
import {projectDeviceType} from './projectDeviceType'
import {projectGalleryItemType} from './projectGalleryItemType'
import {featuredWorkType} from './featuredWorkType'
import {projectType} from './projectType'
import {projectVideoType} from './projectVideoType'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    categoryType,
    postType,
    authorType,
    projectCategoryType,
    archiveItemType,
    journalGalleryItemType,
    projectDeviceType,
    projectGalleryItemType,
    featuredWorkType,
    projectType,
    projectVideoType,
  ],
}
