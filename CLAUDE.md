# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This monorepo contains three packages:

- **`website/`** — Next.js 16 frontend using the Pages Router, React 19 (main application)
- **`cms/`** — Sanity Studio (headless CMS content management)
- **`migration/`** — One-off import of legacy Agility CMS articles into Sanity

## Development Commands

All commands are run from within the relevant subdirectory; there is no root `package.json` or workspace. Requires Node >= 22.22.2. Use npm, not Yarn 1, which mis-hoists `get-it` and breaks the Studio build; the security pins in `cms/package.json` also rely on npm `overrides`. Commit `package-lock.json` changes: without them, Vercel's cached `node_modules` can break major upgrades.

### Website (`cd website`)

```bash
npm run dev      # Start Next.js dev server (localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

### CMS (`cd cms`)

```bash
npm run dev      # Start Sanity Studio (localhost:3333)
npm run build    # Build Sanity Studio
npm run deploy   # Deploy studio to Sanity's hosted URL
```

### Migration (`cd migration`)

```bash
npm run start    # Run migration script
```

**`npm run start` overwrites live content**: it writes directly to the `production` dataset with `createOrReplace`, keyed on `<legacy id>-agility-import`, so re-running it discards Studio edits to imported articles. It requires a `SANITY_WRITE_TOKEN` environment variable; `npm run build` type-checks without touching data.

## Architecture

### Data Flow

Content is authored in Sanity Studio (cms/) and fetched by the Next.js frontend via the Sanity client using GROQ queries. The one API route, `pages/api/revalidate.ts`, rebuilds pages when Sanity's webhook reports a publish.

- Pages are built with `getStaticProps` (incremental static regeneration) so Sanity is only queried when a page is rebuilt, not on every visit; the free Sanity plan blocks all API requests once its monthly quota is used. Each returns `revalidate` from `utils/server-helper.ts`, and article pages use `getStaticPaths` with no prebuilt paths and `fallback: "blocking"`. A publish in Sanity rebuilds the home, listing and settings pages and the article itself through the webhook (needs `SANITY_REVALIDATE_SECRET` in Vercel and the webhook set up in Sanity, see the route's comment); other edits show within the revalidate time.
- `/[category]` stays on `getServerSideProps` because it reads `?page=`; `cachePage(res)` caches it at Vercel's edge for 10 minutes, as do the 1 hour headers in `sitemap.xml`, `llms.txt` and `rss.xml`.
- The Sanity client uses the API CDN for every query, in the browser and on the server, because the API CDN quota is much larger than the API request quota. `/api/revalidate` waits a few seconds before rebuilding so the CDN has dropped the pre-publish copy. Articles and settings pages revalidate once a day; listing pages every 10 minutes.
- `/articles` also queries Sanity **directly from the browser** for search, sorting, category filtering, and infinite scroll, and the 404 page fetches the navbar and footer settings the same way (`hooks/useGlobal.ts`). This is why `next.config.js` inlines `SANITY_PROJECT_ID` and `SANITY_DATASET` through `env`. `client.tsx` ships to the browser, so never add a token to it. Outside production hosts, browser queries go through the `/sanity` rewrite in `next.config.js`, because Sanity's CORS allowlist rejects other origins.
- Every page's data function must return `global: await getLayoutGlobal()` so the navbar and footer links are in the HTML. Server-rendered pages also call `cachePage(res)` before returning props (not for 404s or redirects). Both are in `utils/server-helper.ts`.
- Helpers in `groq-helper.ts` return a `[query, params]` tuple; call them as `client.fetch(...getArticleQuery(slug))`. Pass user input as `$params`, never by interpolating it into the query.

The documented website env and the Studio both point at the `production` dataset. Project ID and dataset are hardcoded in `cms/sanity.config.ts` and `cms/sanity.cli.ts`.

### Key Files

- **`website/client.tsx`** — Sanity client initialization (uses `SANITY_PROJECT_ID` and `SANITY_DATASET` env vars)
- **`website/utils/groq-helper.ts`** — All GROQ queries for fetching articles, categories, etc.
- **`website/utils/image-helper.ts`** — Sanity image URL builder and `next/image` loaders; article images are resized and cropped by Sanity's CDN, not Vercel (hotspot if set, otherwise from the top, never enlarged)
- **`website/components/components.tsx`** — Portable Text renderers shared by every rich text field; new custom block or annotation types in `cms/schemas/block-content.ts` need a renderer here
- **`cms/schemas/`** — Sanity content schemas (Article, Category, Author, PublishingLink, Global)

### Routing

Next.js file-based routing:
- `/` → home page with 12 featured articles
- `/articles` → article listing with infinite scroll, search, and category filtering
- `/[category]` → category archive with paginated links (`?page=2`), the crawlable route to every article
- `/[category]/[slug]` → dynamic article detail page
- `/advertise`, `/biography`, `/newsletter`, `/publishing-links` → static pages
- `/sitemap.xml`, `/llms.txt`, `/rss.xml` → generated from Sanity in `getServerSideProps` (`robots.txt` is a static file in `public/`)

`_app.tsx` wraps every page in `layout/page.tsx` (navbar and footer) unless the page defines `getLayout`.

Import the navbar, footer, and hamburger menu statically: loading them with `next/dynamic` causes hydration errors.

### SEO

Every page renders `components/seo.tsx`, which needs a unique `title`, `description`, and `path` (for the canonical URL). Structured data (JSON-LD), the canonical origin, and description fallbacks live in `utils/seo-helper.ts`. New static pages must also be added to `pages/sitemap.xml.tsx`. Articles without body text are `noindex` and left out of the sitemap.

`components/components.tsx` renders short, fully bold paragraphs as `<h2>` and strips ChatGPT tracking tags from links.

### Motion

`components/site-motion.tsx` (GSAP and Lenis) runs smooth scrolling, gliding same-page links, and scroll reveals, and is off when the visitor asks for reduced motion. Mark elements `data-reveal` (or a list `data-reveal-group`) to ease them in when they are reached; any that are added later, such as filter results, rise in as they arrive. `<main>` is keyed by URL in `layout/page.tsx` (except the `/articles` filters, so typing keeps its focus), so each page's content rises in with CSS (`[data-rise]` in `globals.css`). Use `scrollToTop()` from `site-motion.tsx`, not `window.scrollTo`. Hover link styles are the `text-link`, `nav-link` and `footer-link` classes in `globals.css`.

### Analytics

`components/click-tracking.tsx` reports every link and button click to Vercel Analytics, so new ones need no code. Name a part of the page with `data-track-area`; use `data-track-ignore` on controls that send their own event. Send other events with `trackEvent` from `utils/analytics-helper.ts`, and never include what a visitor typed.

### Path Aliases (website)

TypeScript path aliases configured in `tsconfig.json`:
```
@client, @styles/*, @utils/*, @interfaces/*, @components/*, @layout/*, @pages/*, @context/*
```

## Deployment

Vercel deploys the website from `main`. An old Vercel project nobody can access is still connected to this repo, so `ignoreCommand` in `website/vercel.json` skips builds for every project ID except the current one. Update that ID if the site moves to another Vercel project. Sanity Studio is deployed separately with `npm run deploy` in `cms/`.

## Environment Variables

The website requires a `.env.local` file:
```
SANITY_PROJECT_ID=fcyjcwi3
SANITY_DATASET=production
```

`SANITY_REVALIDATE_SECRET` (Vercel only) must match the secret on the Sanity webhook that calls `/api/revalidate`.

## Sanity Content Models

- **Article** — title, slug, publishedDate, body (Portable Text), image, excerpt, category ref (required), author ref
- **Category** — title, slug
- **Author** — title
- **PublishingLink** — external platform links
- **Global** — singleton by convention (fetched as `[0]`): avatar, bio, social links, subscribe link, and rich text for the advertise, publishing links, and footer sections

Website types in `website/interfaces/sanity/` are handwritten, not generated. When a schema changes, update the matching interface and the projections in `groq-helper.ts`. Articles are filtered by category **title**, not slug or ID.

## Styling

Tailwind CSS with a custom theme:
- Primary color: `#5C0E06`
- Container max-width: `1000px`
- Vertical page spacing is set once on `<main>` in `layout/page.tsx`; pages should not add their own top or bottom margins
- Use `components/button.tsx` for every button and button-styled link (pass `href` for links)
- Put element defaults in `@layer base` in `globals.css` so utility classes can override them
- Custom styles in `website/styles/globals.css`

## No Testing Framework

There is no test setup in this repo.
