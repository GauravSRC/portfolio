# Updating the site

## Where to edit

| Change | Source |
| --- | --- |
| Name, positioning, introduction, contact, education | `src/data/profile.ts` |
| Research questions, experience and student leadership | `src/data/experience.ts` |
| Merged upstream work | `src/data/contributions.ts` |
| Project summaries and case studies | `src/content/work/*.md` |
| Project schema and visibility | `src/content.config.ts` and `src/data/work.ts` |
| About text and portrait | `src/components/Contact.astro` and `src/assets/portrait.png` |
| Robot, interactions and project covers | `src/components/Robot.astro`, `src/scripts/robot.ts`, `src/scripts/motion.ts`, `src/styles/motion.css` and `src/art/studies.ts` |
| Design tokens, spacing and breakpoints | `src/styles/global.css` and `src/styles/pages.css` |
| HTML résumé and print layout | `src/pages/resume/index.astro` and `src/styles/resume.css` |
| Public résumé and preview generation | `public/Gaurav_Singh_Resume.pdf` and `scripts/resume.py` |
| Social image | `scripts/render.mjs` |

## Publish a project

1. Copy a short file such as `src/content/work/slcr.md` and give it a unique lowercase hyphenated file name. This name becomes the slug. Use a category from the schema. Keep the summary short and set a quoted ISO date in `checked`.
2. Provide a real HTTPS destination. Resource fields accept a URL, `private`, `unavailable` or `not supplied`. Omission means no destination was supplied. Only URLs render. Keep internal evidence notes out of the Markdown.
3. For a long study set `study: true` and add Markdown under the frontmatter. Use level-two sections for the contents list. Include setup, contribution, references, results and limitations together. A study can have no external links.
4. Give homepage selections a unique positive integer in `featured`. Optional `dates`, `team`, `sources` (label and url), `metrics` (label, value and context), and `figures` (relative src, alt and caption) can expand the entry. Use images you have permission to publish.
5. Use `draft: true` or `hidden: true` to exclude a file from generated routes, search and sitemap. Source in this repository is public. Keep private material outside Git even for hidden entries. When retiring a study, also remove any editorial links to it from experience or research.
6. Update [the evidence register](content-sources.md). The archive derives categories, searchable text, actions and counts at build time. Check navigation and the empty state with `npm test`.

## Regenerate public files

Run `npx playwright install chromium` once. Use `npm run assets` to refresh `public/social.png` at 1200 × 630. This does not modify the résumé.

The download is the approved PDF. The web view uses vector outlines of the same pages with link positions and an accessible transcript. Changes to the experience table do not automatically edit this file. Keep the source outside Git or under `.reference/`.

1. Review the updated PDF for personal details, dates, typography and working links. Replace `public/Gaurav_Singh_Resume.pdf` with the approved copy.
2. Locally install PyMuPDF in your Python environment if needed with `python -m pip install PyMuPDF`. Run `python scripts/resume.py` from the project root.
3. Review the files in `public/resume-pages/`. Remove any obsolete page assets if the document got shorter. Run `npm run build` and `npm test`.
4. Commit the approved PDF, the matching SVGs and `src/data/resume.json` together. Everything in those files is public. Netlify needs neither Python nor a browser.
