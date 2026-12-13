# Zeno landing page

React + TypeScript + Vite + Tailwind v4 + GSAP/ScrollTrigger. Waitlist on Supabase.

```bash
npm i
cp .env.example .env.local   # fill in Supabase URL + anon key
npm run dev                  # dev server
npm run build && npm test    # typecheck, build, unit tests
```

## Waitlist backend
1. `supabase db push` (applies `supabase/migrations/*_waitlist.sql`: table, unique index, RLS with no public policies, rate-limit function).
2. `supabase secrets set WAITLIST_IP_SALT=<random> ALLOWED_ORIGINS=https://your.site,http://localhost:5173`
3. `supabase functions deploy waitlist-signup`

The browser only calls the Edge Function; the service-role key never reaches the client.
Unset social/contact links in `.env` render as disabled labels, not invented URLs.

## SEO and deployment

`npm run build` creates crawlable HTML for the homepage, legal pages, support page, and research form. The research form is marked `noindex` and omitted from the sitemap. Public pages have unique titles, descriptions, canonical URLs, social preview tags, and matching structured data. The build writes both `privacy.html` and `privacy/index.html` (and equivalents for the other routes) so static hosts can serve clean URLs and trailing-slash URLs.

After deploying `dist` to `https://zeno.sahiltech.app`:

1. Open `/privacy`, `/terms`, `/cookies`, and `/support` directly in a private browser window. View source and confirm each has its own title and canonical URL. If the host serves the homepage HTML for a direct route, configure its clean-URL rewrite to the matching `.html` file.
2. Confirm `/robots.txt` and `/sitemap.xml` are reachable. Submit `https://zeno.sahiltech.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
3. Use Search Console's URL Inspection on the homepage and one legal page to request indexing and check the rendered HTML. Indexing and rankings remain search-engine decisions.
4. Run PageSpeed Insights on the homepage for mobile and desktop, then review its field data and Core Web Vitals. Repeat after major image or animation changes.
5. Review search queries and page click-through rates monthly. Create helpful, specific feature pages only when there is enough original product content to answer those searches.
