---
sidebar_position: 3
---
# Writing docs and posts

This is guidance for a project repo, not this one.

## Docs (`docs/`)

- Plain `.md` files are read as standard CommonMark. Use `.mdx` only if you want React components.
- Order pages with `sidebar_position` front matter or numeric prefixes (`01-setup.md`).
- Subfolders become sidebar sections. Name and order them with a `_category_.json`:
  ```json
  { "label": "Infrastructure", "position": 2 }
  ```
- `index.md` or `README.md` becomes the project's landing page.
- Mermaid works in fenced `mermaid` blocks.
- Links that point outside `docs/` (to source files, say) show up as build warnings, not failures. Use absolute GitHub URLs if you want them to work on the site.

## Blog posts (`blog/`)

Posts go in `blog/`, next to `docs/`. A project with at least one post gets a **Docs / Blog** dropdown and a blog at `/<id>/blog`.

The hub accepts two styles.

**Series posts** (the `blog-sync` format used across these projects). Files are `NN-slug.md`, the first line is `# Title`, and there is no front matter:

```
blog/
  blog.toml            # used by blog-sync, ignored by the hub
  README.md            # series index, always first in the blog sidebar
  01-why-i-built-it.md
  02-first-prototype.md
```

These have no dates, so the blog lists them newest part first by file name.

**Dated posts.** Name the file `YYYY-MM-DD-title.md` (or a `YYYY-MM-DD-title/index.md` folder if the post has images), optionally with front matter such as `title`, `authors`, `tags`. Date ordering applies.

Relative links between posts (`[next](02-first-prototype.md)`) resolve on the hub as well.

## Where the files end up

| In the project repo | On the site |
|---|---|
| `docs/setup.md` | `/<id>/setup` |
| `docs/index.md` | `/<id>/` |
| `blog/01-intro.md` | `/<id>/blog/01-intro` |
