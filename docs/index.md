---
sidebar_position: 0
---
# Docs hub

One private site for the docs and blog posts of every project. Each project keeps its docs in its own repo, in `docs/`, and its posts in `blog/`. This repo pulls them in, builds a [Docusaurus](https://docusaurus.io) site and serves it from a Proxmox LXC on the LAN.

```mermaid
flowchart LR
  P["project repos<br/>docs/ and blog/"] --> C["collect.mjs"]
  C --> B["Docusaurus build"]
  B --> N["nginx in an LXC<br/>(LAN only)"]
```

## What you get

- A card for every project on the home page, and a navbar entry for each.
- One docs section per project, with a sidebar built from its folder structure.
- A blog per project, shown only when the project has posts.
- Search across all of it, built into the site (no external service).
- Mermaid diagrams in fenced `mermaid` blocks.

## Where things are

| Path | What it does |
|---|---|
| `projects.json` | The list of projects the hub collects |
| `scripts/collect.mjs` | Copies each project's docs and blog into this repo |
| `docusaurus.config.js` | One docs instance and (if it has posts) one blog instance per project |
| `hub/` | The hub's own About page |
| `Jenkinsfile` | Builds and rsyncs the site to the LXC |
| `deploy/` | nginx config, LXC setup script, and the self-building timer |

## Read next

- [Architecture](architecture.md): how collection, the build and the site fit together
- [Projects](projects.md): `projects.json` and how a project gets listed
- [Writing docs and posts](writing.md): what to put in a project repo
- [Deployment](deployment.md): the LXC, nginx, and the two ways to publish
- [Development](development.md): running it locally and fixing common problems
