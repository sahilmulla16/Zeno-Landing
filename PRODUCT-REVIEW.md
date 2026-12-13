# Zeno product expansion

## Architecture and decisions

The existing React, TypeScript and Vite site uses Tailwind, Manrope, GSAP, a small history router and a Node prerender script. The original six routes include the landing page, three legal pages, support and research. The previous default route rendered the homepage for unknown paths. Preview now serves the generated files in multipage mode. Development retains the SPA fallback. Vercel has clean URLs and no catch-all rewrite. The existing waitlist, support and research submissions use Supabase. No new service receives demo data.

The design keeps the black canvas, violet accents, phone imagery, pill buttons and centered navigation. An interactive selector leads into alternating product chapters. Feature pages pair short stories with an actual screen, a sticky walkthrough on wide screens and a stacked mobile layout. The blog uses a narrower reading column. The automatic demo uses a sample step caption alongside a real transaction-history clip. The clip does not show notification ingestion. The Quick Add form simplifies the native overlay. The AI examples are predefined, and the spending slider uses ₹8,400 of sample spending. The privacy diagram switches between offline, connected and optional data flows.

Skill selection used find-skills, frontend-design, impeccable, no-slop-ui, design-taste-frontend, emil-design-eng, seo-audit, seo and schema. Three.js skills were already installed. CSS and native media controls were sufficient for the device frames.

## Routes and search intent

| Route | Reader goal |
| --- | --- |
| / | Find an Android expense tracker |
| /features | Compare tracking methods and tools |
| /features/automatic-expense-tracking | Record eligible UPI alerts in India |
| /features/quick-add | Log cash from an Android shortcut |
| /features/zeno-ai | Ask questions about recorded spending |
| /features/budget-tracker | Compare a monthly limit with actual spending |
| /features/privacy-and-offline | Understand offline storage and connectivity |
| /blog | Browse practical guides |
| /blog/how-to-track-upi-expenses | Reconcile UPI app histories without duplicates |
| /blog/how-to-track-daily-expenses | Establish a manageable daily recording routine |

[Android listings](https://play.google.com/store/apps/details?id=com.rabbitoexpance.app) show demand language around UPI alerts, cash and offline use. [Google Pay Help](https://support.google.com/pay/india/answer/7430307?hl=en) clarifies the limits of a single app history. These are qualitative signals. No measured search volume, ranking or conversion data was available. Avoid SMS inbox claims for Zeno.

## Implementation inventory

- src/config/product.ts holds the feature and article content. src/pages/Product.tsx and product.css implement Device, Demo, Related, FeatureStory, FeatureIndex and Blog.
- src/App.tsx, components/navigation/Navbar.tsx and components/footer/Footer.tsx under src connect routes, menus and footer links. src/config/content.ts updates homepage copy.
- src/config/seo.ts, src/lib/router.tsx, scripts/prerender.mjs, public/sitemap.xml, vite.config.ts and vercel.json cover metadata, route output, sitemap checks, GSAP chunk separation and hosting.
- src/lib/analytics/researchEvents.ts extends the existing in-window event mechanism. Events cover feature visits, demo start and completion, playback, contextual waitlist and related feature clicks. Demo inputs never enter event payloads. No hosted tracker was added.
- Fourteen indexable pages have canonical URLs, social tags and JSON-LD. Research stays noindex. Site, organization, Android application, breadcrumbs and BlogPosting describe the visible content. No prices, ratings or video upload dates were invented. See [Google article guidance](https://developers.google.com/search/docs/appearance/structured-data/article).

## Asset manifest

Place files under public/media/zeno/. The Device component uses a portrait frame, WebP poster and silent inline video. Use a matching WebM source instead of MP4 if desired. Capture with fictional transactions and no personal identifiers. Keep the native aspect ratio and export 540 px wide H.264 clips and 640 px wide WebP posters.

| Files | Source and target | Interaction |
| --- | --- | --- |
| transactions.mp4, transactions.webp | transactions.mp4, automatic page and overview | 3.6 seconds of transaction review, list poster |
| quick.mp4, quick.webp | quickadd.mp4, Quick Add and overview | 14 seconds of shortcut entry and category selection, category poster |
| ai.mp4, ai.webp | zeno AI.mp4, AI and overview | 16 seconds of questions, results and comparisons, results poster |
| budget.mp4, budget.webp | budget.mp4 and 13 December budget screenshot, budget and overview | 17 seconds of ring and category drilldown, 60% budget poster |
| weekly.webp | 1 December weekly chart screenshot, privacy and overview | Static weekly report |
| auto-track.mp4, auto-track.webp | Requested for automatic demo | 8–12 seconds from an eligible notification to the saved row, poster showing the alert |
| offline.mp4, offline.webp | Requested for privacy demo | 8–12 seconds showing airplane mode, cash entry and saved row, poster showing offline state |
| income-popup.webp, No-Money.webp | Requested for budget demo | Original transparent mascot art at least 512 px square for within-limit and exceeded states |

Requested files are not referenced in production. Wire the two videos to Device after review, and switch the two mascot files on the budget demo’s over condition. Confirm the recordings contain only publishable sample records. Confirm the Zeno Finance editorial byline before publishing. The visible date records the content update on 13 December 2026. Add the actual publication date on first release. Reconfirm shortcut compatibility and launch status with the app owner.

## Verification and release

Local checks covered the production build, TypeScript, 10 unit tests, lint with five prior warnings, direct HTTP requests for all 15 routes, 404, robots, sitemap, canonical URLs, JSON-LD parsing, single H1, local page links, demo interactions, keyboard menu behavior and playback in Chrome at 390, 768 and 1440 px. Quick Add mobile Lighthouse lab scores were 92 performance and 100 each for accessibility, best practices and SEO. LCP was 2.0 seconds, CLS 0 and total blocking time 300 ms. Real-user INP and field metrics remain unmeasured. No live form submissions, manual screen reader session or external rich result validation were performed.

1. Review the source media, byline and feature claims. In Vercel use npm run build and output directory dist, preserving existing environment variables.
2. Check a preview deployment first. Open nested routes directly, confirm 404 for an unknown URL, inspect canonical source and play the clips on a real Android phone. Check [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Validator](https://validator.schema.org/).
3. After approval and production deployment, submit https://zeno.sahiltech.app/sitemap.xml in [Search Console](https://search.google.com/search-console). Inspect one article and one feature, compare selected canonicals, and monitor indexing, impressions, queries and Core Web Vitals. No live deployment has been verified.
