# Docs hub: A blog for every project - Part 6

*~7 min read*

Most of my projects also have a blog series: a `blog/` folder of numbered
markdown posts, published to Ghost by a separate tool. Those posts are the story
of why the project looks the way it does, and I wanted them in the hub next to
the docs. The docs say what the system is; the posts say how it got that way.

## The layout

Each project's blog lives in `blog/`, beside `docs/`, and the hub gives it a blog
at `/<id>/blog`. The navbar entry for a project with posts becomes a dropdown
with **Docs** and **Blog**; one without keeps its plain link.

Collect copies `blog/` to `projects-blog/<id>/`. It has to be a separate folder
from the docs: put under `projects/<id>/`, the docs plugin would try to read posts
as docs pages.

## One blog plugin per project

The same trick as the docs. Docusaurus lets you add the blog plugin several times
with distinct ids:

```js
blogProjects.map(p => [
  '@docusaurus/plugin-content-blog',
  {
    id: `${p.id}-blog`,
    path: `projects-blog/${p.id}`,
    routeBasePath: `${p.id}/blog`,
  },
])
```

The route `/<id>/blog` sits inside the docs instance's `/<id>/` space.
Docusaurus resolves the more specific route first, so the two coexist as long as
the project has no doc literally called `blog`.

## Only when there are posts

`blogProjects` is the list of projects whose `projects-blog/<id>` has at least
one `.md` or `.mdx` file. The config checks this on disk when it loads. It means:

- no empty blog pages for projects with no posts;
- no dropdown on those projects' navbar entries;
- the search plugin's blog route and folder lists only include real blogs.

The consequence is that the config depends on the output of collect, so collect
has to run before `build` or `start`. The Jenkinsfile and the timer script already
do.

## The part I got wrong at first

My first version worked on a test post named `2026-12-01-first.md`. The real
posts aren't named like that. They follow the Ghost sync tool's format: `NN-slug.md`,
a `# Title` first line, and no front matter, so no dates.

Docusaurus filled in a date for each from the file's modification time, which
in a fresh clone is the same instant for all of them, and then listed them in
whatever order the ties fell. An 18-part series displayed as part 12, part 1,
part 2... The blog's `README.md`, which is a series index, was sorted in among the posts.

The fix was in two parts, both in the blog plugin options:

- pin the series `README.md` (or `index.md`) first, ahead of the posts, so the index sits at the top of the sidebar and its relative links to the parts resolve;
- add a `processBlogPosts` function that, when no post in a blog has a date,
  sorts newest part first by file name.

If any post has a real date (a `YYYY-MM-DD-` prefix or `date:` front matter),
the normal date ordering is left alone. The dates shown on undated posts are
still the build-time ones, which is a wart I've accepted.

## What I'd still like

Real dates. The Ghost tool schedules posts every other day and knows exactly
when each one went live, but the hub reads only the markdown. Pulling the
publication date back into the file would fix both the displayed dates and the
ordering, and make the workaround above unnecessary.

That's the end of this series, and this page is, like the others, built by the
hub it describes.
