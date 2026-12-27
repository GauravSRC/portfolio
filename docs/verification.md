# Local handoff · 27 December 2026

## Build and content

- Node 24.24.0. Astro strict check returned zero errors, warnings or hints. The static build produced eight HTML pages, including a real 404, four case studies and a searchable 14-project archive.
- The A4 résumé has one page, 2,065 extracted text characters and six link annotations. The rendered page, text bounds and destinations were reviewed. Public HTML, project files and extracted PDF text were checked for excluded personal details. The original document is outside version control.
- Public GitHub project and PR links, the GSoC project, report, dataset and Kahiye interface were checked. LinkedIn was not independently verifiable. Kahiye returned ready with imported data. No speech or banking session was started. See [sources](content-sources.md).

## Browser checks

- Playwright with Chromium 161.0.8219.4 and Firefox 162.0.1 passed `scripts/smoke.mjs`. All eight pages fit 320, 360, 390, 768, 1024 and 1440 CSS pixels without page-wide overflow. Also checked reflow at 640 CSS pixels with a 2× device scale, equivalent to a 1280-pixel viewport at 200%. The four-column Casanovo table fits a 280-pixel content area.
- Checked internal destinations, local 404 response, asset loading, PDF signature, search with category selection, zero results and reset, skip link, mobile menu, Escape, focus restoration, outside dismissal, reduced motion, saved theme, clipboard success and failure and links without scripts. No browser console errors were recorded.
- Axe WCAG A and AA checks found no violations on the eight dark pages and a separate light home check. Forced colors retained the selected filter. These checks do not establish full accessibility compliance.
- Inline executable JavaScript measured 1,022 bytes gzipped on home and 1,199 bytes in the archive. There were no external first-party script requests.

## Lighthouse

Local static homepage, Lighthouse 13.9.1, simulated mobile defaults in headless Chromium. The isolated run scored 81 performance, 100 accessibility, 100 best practices and 66 SEO. First and largest contentful paint were both 1.4 s. Speed index was 2.3 s, total blocking time 750 ms and layout shift 0. A concurrent browser run scored 76 for performance. Style and layout work dominated the main thread. Performance remains below the target on this machine. The SEO audit flagged the intentional noindex setting on local builds.

## Hosting

Separate test builds with simulated Netlify production and deploy-preview contexts passed checks for seven canonical routes, absolute social image links, sitemap inclusion, crawler rules, preview noindex and 404 exclusion. These builds used the existing public portfolio origin as a test fixture outside the shipping output.

Netlify access was unavailable. The GitHub import, production URL, public visitor access, live metrics and automatic deployment of a matching commit still need verification. Use the [deployment guide](deployment.md).
