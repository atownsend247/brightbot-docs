---
sidebar_position: 5
---
# Development

Needs Node 20 or newer. `.node-version` pins the version used on the build agent.

## Run it locally

```bash
npm ci
LOCAL_ROOT=~/code npm run collect   # copy docs and blogs from ~/code/<id>/ instead of cloning
npm start                           # http://localhost:3000
```

`LOCAL_ROOT` expects one checkout per project, in a folder named after the project `id`. Without it, `collect` clones every repo with your normal git credentials, into `.cache/repos/`.

Other commands: `npm run build` produces `build/`, and `npm run serve` serves that build.

Collection deletes and recreates `projects/` and `projects-blog/`. Both are gitignored, along with `build/`, `.docusaurus/` and `.cache/`.

## Changing the site

| To change | Edit |
|---|---|
| Which projects appear | `projects.json` |
| What is copied, and from where | `scripts/collect.mjs` |
| Routes, plugins, navbar, search | `docusaurus.config.js` |
| Sidebar rules | `sidebars.js` |
| Home page | `src/pages/index.js` |
| The About page | `hub/index.md` |

`docusaurus.config.js` checks `projects-blog/` when it loads, so run `collect` before `build` or `start`, or blogs won't be registered.

## Troubleshooting

**A project shows "Docs could not be fetched on the last build".** The clone failed. Check that the `repo` URL is HTTPS and that the `github-checkout` token can read it. Run collect with `STRICT=1` to see it fail loudly.

**A project shows "No `docs/` folder in this repo yet".** The repo exists but has no folder at `docsPath`. Add one, or fix `docsPath`.

**Blog link is missing.** The project has no `.md` or `.mdx` files in its blog folder, or `blogPath` is wrong. Blogs only appear when there is at least one post.

**Posts are in the wrong order.** If any post in a blog has a date, date order applies to all of them. Either date every post or none. See [Architecture](architecture.md#blog-posts-without-dates).

**Build warnings about broken links.** Expected when docs link to files outside `docs/`. They don't fail the build.

**The build fails on a stray `<` or `{`.** The file is being parsed as MDX. Rename it from `.mdx` to `.md`.
