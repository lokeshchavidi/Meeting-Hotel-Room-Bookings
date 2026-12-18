# Google SEO checklist (Steins)

## Already in the app
- Meta title, description, keywords
- Open Graph + Twitter cards
- Canonical URLs (per page)
- `robots.txt` (blocks `/app` and `/admin`)
- `sitemap.xml`
- JSON-LD (hotel + meeting room)
- Google site verification meta tag
- Per-page titles via `<Seo />`

## After deploy
1. On Render Static Site, set:
   - `VITE_SITE_URL=https://YOUR-FRONTEND.onrender.com`
   - (keep) `VITE_API_BASE_URL=https://YOUR-API.onrender.com/api`
2. Update host in `public/robots.txt` and `public/sitemap.xml` if your URL differs from `steins-frontend.onrender.com`
3. Google Search Console → add property → Verify (meta tag already added)
4. Sitemaps → submit `https://YOUR-FRONTEND.onrender.com/sitemap.xml`
5. Request indexing for `/` and `/rooms`

## Tips
- Prefer a **custom domain** for stronger branding in search
- SPA limitation: Google indexes JS sites, but content is stronger with SSR later if needed
- Keep public pages crawlable; private dashboards stay `noindex`
