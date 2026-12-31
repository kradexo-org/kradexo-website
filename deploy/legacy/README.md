# Legacy subdomain redirects

The main website serves calculators at `/home/<slug>-calculator` and JSON tools at `/developer/<slug>`. The old subdomains should continue to accept requests and permanently redirect known URLs to their matching pages.

## Generate

Run `node scripts/build-legacy-redirects.mjs` after adding or removing calculator pages or updating `lib/formatter-pages.json`. The generated folders are standalone Cloudflare Pages outputs.

## Deploy

1. Publish the main website from the intended release first. Confirm the destination pages load at their canonical URLs.
2. Publish `deploy/legacy/calc` as the output directory of the Pages project serving `calc.kradexo.com`.
3. Publish `deploy/legacy/jsonformatter` as the output directory of the Pages project serving `jsonformatter.kradexo.com`.
4. Keep both custom domains attached to their redirect projects. Removing the domains would stop old links from redirecting.
5. Check representative old URLs and their destinations, then monitor the domain property in Search Console.

Known paths return 301 redirects. Unknown paths return the included 404 page. The sitemap on each old host redirects to the main sitemap. These files do not deploy themselves.

