# Docs hub: Why one hub - Part 1

*~4 min read*

Every project I run has a `docs/` folder. The inventory system has an
architecture page, a data model and an API reference. The childminder app has
user guides and an ISO 27001 section. The Jenkins shared library has usage and AWS docs. They're all in markdown, they all live next to the code, and they're
all in different repositories.

That arrangement is good for writing and bad for reading. To find out how
something works, I first have to remember which repo it's in, then open GitHub,
then click through folders. Search only covers one repo at a time, and none of
it renders Mermaid diagrams the same way, or in a way I'd call pleasant.

## What I ruled out

**One big docs repo.** It would give me one place to read, but the docs would be
separated from the code they describe. They'd go stale, because a change to the
code wouldn't touch them. The best thing about docs in the project repo is that a
pull request can change both.

**A hosted wiki.** The docs are private, and I didn't want to copy them into a
second place that I'd then have to keep in sync by hand.

**GitHub Pages per project.** That solves rendering, but not the finding. It's
still N sites.

## The shape I settled on

Keep the docs where they are. Add one more repository whose only job is to pull
them all in, build them into a single site, and serve it on my network:

```
project repos (docs/) ──► collect ──► Docusaurus build ──► nginx in an LXC
```

The hub owns no content except a short About page. A project appears on the site
because it's listed in a file, `projects.json`, with a slug, a display name, a
repo URL, a branch and the folder to read. Everything else is derived.

That gives me the properties I wanted:

- **The docs stay with the code.** Writing them is the same pull request.
- **One place to read and one search box.** The site has a card per project and
  a navbar entry for each.
- **Nothing to maintain by hand.** The site is rebuilt every 30 minutes from
  whatever's on each project's main branch.
- **Private by default.** nginx answers only private address ranges, so the site
  is reachable on the LAN and over Tailscale and nowhere else.

## What it costs

The hub is always a little behind. A change merged to a project shows up on the
next build, not immediately, though the build runs on a timer and can be started
by the project's pipeline. And because the hub reads other people's folders, a
broken docs folder in one project has to not take the whole site down. That
turned out to shape the collect script more than anything else.

That script is next: [Collecting docs from many repos](02-collecting-docs-from-many-repos.md).
