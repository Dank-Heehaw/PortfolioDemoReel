import {defineQuery} from 'next-sanity'

export const PROJECTS_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current)]
    | order(coalesce(sort, 9999) asc, year desc, title asc) {
      "slug": slug.current,
      title,
      category,
      tags,
      year,
      featured,
      "cover": cover.asset->url,
      "coverAlt": cover.alt
    }
`)

export const FEATURED_PROJECTS_QUERY = defineQuery(`
  *[_id == "featuredWork"][0]{
    "projects": projects[]->{
      "slug": slug.current,
      title,
      category,
      tags,
      year,
      "cover": cover.asset->url,
      "coverAlt": cover.alt
    }[defined(slug)]
  }
`)

export const PROJECT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "project" && slug.current == $slug][0] {
    "slug": slug.current,
    title,
    category,
    pageType,
    role,
    year,
    designer,
    contribution,
    prototypeUrl,
    tags,
    software,
    summary,
    body,
    "cover": cover.asset->url,
    "coverAlt": cover.alt,
    "hero": hero.asset->url,
    "heroWidth": hero.asset->metadata.dimensions.width,
    "heroHeight": hero.asset->metadata.dimensions.height,
    "heroAlt": hero.alt,
    "devices": devices[0...15]{
      _key,
      label,
      "src": image.asset->url,
      "width": image.asset->metadata.dimensions.width,
      "height": image.asset->metadata.dimensions.height,
      "alt": image.alt
    },
    video{src, label, "poster": poster.asset->url},
    shortVideo{src, label, "poster": poster.asset->url},
    "gallery": gallery[0...15]{
      _key,
      "src": image.asset->url,
      "width": image.asset->metadata.dimensions.width,
      "height": image.asset->metadata.dimensions.height,
      alt,
      layout
    },
    "nextProject": nextProject->{title, "slug": slug.current, category, pageType, year, "cover": cover.asset->url}
  }
`)
