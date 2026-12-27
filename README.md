# Gaurav Singh

A static portfolio about applied AI, research engineering and scientific machine learning. The homepage leads to four case studies, a searchable work archive, upstream contributions and a printable résumé.

## Run locally

Use Node 24.24.0, pinned in `.nvmrc`, `package.json` and `netlify.toml`. Install that version with your preferred Node manager, then run the following from the repository root.

```sh
npm ci
npm run dev
```

Astro 7.5.3 renders typed Markdown collections to static HTML. Tailwind CSS 4.3.5 runs through its Vite plugin. Fonts and images ship with the site. There is no runtime service or API key.

## Verify and publish

```sh
npx playwright install chromium firefox
npm run check
npm run build
npm test
npm run preview
```

Run `npm run assets` before the final build whenever the public résumé, introduction or hero art changes. This regenerates the committed one-page PDF and sharing image with Chromium. Inspect both, then rebuild to copy them into `dist/`.

Push reviewed changes to `main`. After the [one-time Netlify import](docs/deployment.md), each production push rebuilds from the lockfile. See [editing instructions](docs/content-guide.md), [sources](docs/content-sources.md) and [validation](docs/verification.md).

## Maintenance

Update roles and dates when they change. Every few months check the demo, profile links, PR states, benchmarks and any new public artifacts. Review supported Node and Astro versions alongside the lockfile. Upgrade intentionally and rerun the checks. Keep `dist/` disposable and originals outside version control.
