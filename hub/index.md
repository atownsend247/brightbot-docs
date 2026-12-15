---
sidebar_position: 0
---
# About this hub

Each project keeps its docs in its own repo, in a `docs/` folder. This site gathers them all.

## Add a project

1. Add an entry to `projects.json` in the docs-hub repo (`id`, `name`, `repo`, `branch`, `docsPath`).
2. Push. The next build picks it up.

## Writing tips

- Order pages with `sidebar_position` front matter or numeric file prefixes (`01-setup.md`).
- Subfolders become sidebar categories. Add `_category_.json` with `{"label": "Infra", "position": 2}` to name and order them.
- Mermaid diagrams work in fenced ```` ```mermaid ```` blocks.
