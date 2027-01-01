# Portfolio site

This Next.js app uses the Sanity Studio at `/studio` to manage project, journal, and archive content.

## Sanity setup

Copy `.env.example` to `.env.local` and set the public Sanity project ID and dataset. The current public site uses the `production` dataset; only publish content intended to appear on the website. No API token is needed for published content.

Run the app and open [http://localhost:3000/studio](http://localhost:3000/studio) to manage content. The Studio schema is defined in `src/sanity/schemaTypes`; schema changes must be reviewed and deployed to the connected Sanity project before editors can use new fields.

The existing local project catalog, Markdown journal posts, and archive items remain as fallbacks until their Sanity documents are published.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

```
vercel --prod
