# Docs hub

One private site for the markdown docs of every project. Each project keeps its docs in its own repo, in `docs/`. This repo pulls them in, builds a Docusaurus site and serves it from a Proxmox LXC on the LAN.

```
project repos (docs/) ──► collect.mjs ──► Docusaurus build ──► nginx in LXC (LAN only)
```

## What's here

| Path | What it does |
|---|---|
| `projects.json` | The list of projects: `id` (URL slug), `name`, `repo`, `branch`, `docsPath` |
| `scripts/collect.mjs` | Clones or pulls each repo and copies its docs into `projects/<id>/` and its blog into `projects-blog/<id>/` |
| `docusaurus.config.js` | One docs section per project, local search, Mermaid |
| `hub/` | The hub's own About page |
| `Jenkinsfile` | Option A: Jenkins builds and rsyncs the site to the LXC |
| `deploy/setup-lxc.sh` | Sets up nginx (and optionally the self-build timer) in the container |
| `deploy/build-on-lxc/` | Option B: the container rebuilds itself every 30 minutes |

## Try it locally

```bash
npm ci
LOCAL_ROOT=~/code npm run collect   # copies from ~/code/<id>/docs instead of cloning
npm start                           # http://localhost:3000
```

Without `LOCAL_ROOT`, `collect` clones each repo over SSH using your normal git credentials.

## Set up the container

1. In Proxmox, create an unprivileged LXC from the **Debian 13** template.
   - Serve only (option A): 1 core, 256 MB RAM, 4 GB disk.
   - Self-building (option B): 2 cores, 2 GB RAM, 8 GB disk.
2. Copy the `deploy/` folder into it and run as root:
   ```bash
   bash deploy/setup-lxc.sh                # option A
   bash deploy/setup-lxc.sh --build-here   # option B
   ```
   The script prints the next steps for whichever option you picked.
3. Optional: add a DNS entry for `docs.lan` on your router or Pi-hole pointing at the container's address.

nginx only answers private address ranges (and Tailscale's `100.64.0.0/10`). Tighten the `allow` lines in `deploy/nginx-docs-hub.conf` if you want just your own subnet.

## Option A: Jenkins

Use this if a Jenkins agent can reach the container over SSH.

1. Create a pipeline job called `docs-hub` from this repo's `Jenkinsfile`.
2. Add a "Username with password" credential `github-checkout`: a GitHub token with read access to the project repos.
3. The agent's own SSH key is used for the rsync (the pipeline no longer uses `sshagent`). Put its public key in `/home/docs/.ssh/authorized_keys` on the container.
4. Set `DOCS_HOST` in the `Jenkinsfile` to the container's address.

To rebuild as soon as a project's docs change, add this to the end of each project's pipeline:

```groovy
post {
  success {
    script {
      if (currentBuild.changeSets.any { cs -> cs.items.any { it.affectedPaths.any { p -> p.startsWith('docs/') } } }) {
        build job: 'docs-hub', wait: false
      }
    }
  }
}
```

The job also runs every 30 minutes as a fallback.

## Option B: the container builds itself

Use this if your Jenkins is cloud-hosted and can't reach the LAN. The container pulls this repo, collects, builds and publishes on a systemd timer, so nothing has to reach into your network.

```bash
systemctl start docs-hub-build             # build now
journalctl -u docs-hub-build -f            # watch it
systemctl list-timers docs-hub-build.timer # next run
```

## Add a project

Projects can register themselves: add this stage to the project's Jenkinsfile (needs the `bb-jenkins-shared-lib` step `registerDocs` and the `github-commit` Jenkins credential, a token with write access to this repo):

```groovy
stage('Register docs') {
  when { branch 'main' }
  steps { registerDocs() }   // optional: name:, docsPath:, id:, branch:
}
```

It adds or updates the entry in `projects.json`, pushes to `main` and triggers the hub job. Re-running changes nothing.

Or add an entry to `projects.json` by hand and push. If the repo has no `docs/` folder yet, the hub shows a placeholder page for it.

## Writing docs in a project repo

- Plain `.md` files are read as standard CommonMark, so stray `<` and `{` won't break the build. Use `.mdx` only if you want React components.
- Order pages with `sidebar_position` front matter or numeric prefixes (`01-setup.md`).
- Subfolders become sidebar sections. Name and order them with `_category_.json`:
  `{ "label": "Infrastructure", "position": 2 }`
- `README.md` or `index.md` becomes the project's landing page.
- Mermaid diagrams work in ```` ```mermaid ```` blocks.
- Links that point outside `docs/` (e.g. to source files) show up as build warnings, not failures.

## Blog posts in a project repo

Put posts in `blog/` next to `docs/` (override with `blogPath` in `projects.json`). Both styles work: `blog-sync` series posts (`01-title.md`, a `# Title` first line, no dates, listed newest part first) and dated posts (`YYYY-MM-DD-title.md`). A `README.md` or `index.md` in `blog/` is the series index and is always first in the blog sidebar. Projects with at least one post get a Docs / Blog dropdown in the navbar and a blog at `/<id>/blog`; projects without posts keep a plain link.
