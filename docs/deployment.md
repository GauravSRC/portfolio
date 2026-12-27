# Git-driven Netlify deployment

The source of truth is [GauravSRC/portfolio](https://github.com/GauravSRC/portfolio) on `main`. Each build creates the static `dist/` tree. This project needs no adapter, application backend, API key or analytics account.

The production address is [gauravsrc.netlify.app](https://gauravsrc.netlify.app/). The settings below describe the import if the site ever needs reconnecting.

## One-time connection

1. In [Netlify Projects](https://app.netlify.com/), select the intended free team. Check for an existing connected portfolio project first. Go to **Import a Git repository → GitHub**. If requested, grant the Netlify GitHub app access to **GauravSRC/portfolio**.
2. Select that repository and set **main** as the production ref. Keep the base directory at the repository root. The checked-in `netlify.toml` sets **npm run build**, **dist** and Node **24.24.0**. Use the free Netlify address. Leave optional paid services and billing changes off.
3. Publish. Confirm the deployment shows a Git source and the same revision as `git rev-parse origin/main`. Check public visitor access in a private window. If the site is restricted, allow public visitors for this portfolio.
4. Open the homepage, `/work/`, a deep link such as `/work/casanovo/`, `/resume/`, the PDF and a missing URL. Confirm the missing path returns HTTP 404. Inspect the actual canonical, social image, `/robots.txt` and `/sitemap.xml` on that origin. To run the smoke tests against the published site, set `TEST_ORIGIN` to its public HTTPS origin for `npm test`.
5. On the next substantive edit, verify the push starts another production build and that the revision changes. No manual upload, deploy hook or empty commit is needed.

## Metadata and previews

[Netlify’s build variables](https://docs.netlify.com/build/configure-builds/environment-variables/) supply `URL` for the main site and `CONTEXT` for the deploy type. `astro.config.mjs` requires a public origin for production. Non-production deployments use production canonical paths and request no indexing. A local build without an origin omits absolute canonical links and blocks indexing. The sitemap includes only home, archive, résumé and published study pages in indexable builds.

`netlify.toml` pins `SITE_URL` to the current production origin. If renaming the site or moving hosts, update this value to the new permanent HTTPS origin without a path or query before building. It takes precedence over Netlify’s automatic origin. Republish after a name change and verify the links. Keep normal directory routes and serve `404.html` for missing pages. Do not use an SPA rewrite.

## Reproducibility

Astro 7.5.3, Tailwind 4.3.5 via its Vite plugin and Node 24.24.0 were selected on 27 December 2026 using the registry and the [Astro requirements](https://docs.astro.build/en/install-and-setup/), [content collections guide](https://docs.astro.build/en/guides/content-collections/), [Tailwind integration](https://tailwindcss.com/docs/installation/framework-guides/astro), [Node release schedule](https://nodejs.org/en/about/previous-releases) and [Netlify Astro guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/astro/). Keep runtime pins in sync. Use `npm ci` to reproduce the dependency tree and `npm run build` for the portable output. Free hosting depends on provider limits and account settings.
