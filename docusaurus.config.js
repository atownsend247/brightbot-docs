// @ts-check
const fs = require('node:fs');
const path = require('node:path');
const projects = require('./projects.json');

// Projects with at least one blog post (collect.mjs copies <repo>/blog to projects-blog/<id>).
const hasPosts = dir => fs.existsSync(dir) &&
  fs.readdirSync(dir, { recursive: true }).some(f => /\.mdx?$/.test(String(f)));

// blog-sync style posts ("01-slug.md", "# Title", no front matter) have no dates, so Docusaurus
// would stamp them all with the build time and list them in a random order. When none of a blog's
// posts carries a date, list them newest part first by file name instead.
const hasDate = post =>
  post.metadata.frontMatter.date || /(^|\/)\d{4}-\d{2}-\d{2}/.test(post.metadata.source);
// A README.md or index.md at the top of a blog folder is the series index: pin it first.
const isSeriesIndex = post =>
  /projects-blog\/[^/]+\/(readme|index)\.mdx?$/i.test(post.metadata.source);
const orderPosts = async ({ blogPosts }) => {
  const index = blogPosts.filter(isSeriesIndex);
  const posts = blogPosts.filter(post => !isSeriesIndex(post));
  const ordered = posts.some(hasDate)
    ? posts
    : [...posts].sort((a, b) => b.metadata.source.localeCompare(a.metadata.source));
  return [...index, ...ordered];
};

// When this build ran (the config is evaluated once per build), shown in the footer.
const builtAt = new Date().toLocaleString('en-GB', {
  timeZone: 'Europe/London', dateStyle: 'long', timeStyle: 'short',
});

// Hub commit being built: Jenkins sets GIT_COMMIT; on the LXC (or locally) ask git.
const commit = (() => {
  try {
    return process.env.GIT_COMMIT ||
      require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: __dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
  } catch {
    return '';
  }
})();
const commitLink = commit
  ? ` · <a href="https://github.com/atownsend247/brightbot-docs/commit/${commit}">${commit.slice(0, 7)}</a>`
  : '';

const blogProjects = projects.filter(p => hasPosts(path.join(__dirname, 'projects-blog', p.id)));

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'Docs Hub',
  tagline: 'All project docs in one place',
  url: 'http://docs.lan',
  baseUrl: '/',
  favicon: undefined,
  onBrokenLinks: 'warn',            // repo docs often link outside their docs/ folder
  markdown: {
    format: 'detect',               // .md = plain CommonMark, .mdx = MDX (stops stray < and { breaking builds)
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'warn' },
  },
  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        indexBlog: blogProjects.length > 0,
        docsRouteBasePath: ['hub', ...projects.map(p => p.id)],
        docsDir: ['hub', ...projects.map(p => `projects/${p.id}`)],
        blogRouteBasePath: blogProjects.map(p => `${p.id}/blog`),
        blogDir: blogProjects.map(p => `projects-blog/${p.id}`),
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],
  presets: [
    ['classic', {
      docs: {                       // the hub's own pages; each project gets its own instance below
        path: 'hub',
        routeBasePath: 'hub',
        sidebarPath: require.resolve('./sidebars.js'),
      },
      blog: false,
      theme: {},
    }],
  ],
  plugins: [
    ...projects.map(p => [
      '@docusaurus/plugin-content-docs',
      {
        id: p.id,
        path: `projects/${p.id}`,
        routeBasePath: p.id,
        sidebarPath: require.resolve('./sidebars.js'),
        editUrl: undefined,
      },
    ]),
    ...blogProjects.map(p => [
      '@docusaurus/plugin-content-blog',
      {
        id: `${p.id}-blog`,
        path: `projects-blog/${p.id}`,
        routeBasePath: `${p.id}/blog`,
        blogTitle: `${p.name} blog`,
        blogSidebarTitle: 'Recent posts',
        blogSidebarCount: 'ALL',
        onUntruncatedBlogPosts: 'ignore',
        showReadingTime: true,
        processBlogPosts: orderPosts,
      },
    ]),
  ],
  customFields: { blogProjectIds: blogProjects.map(p => p.id) },   // read by src/pages/index.js
  themeConfig: {
    navbar: {
      title: 'Docs Hub',
      items: [
        ...projects.map(p => blogProjects.includes(p)
          ? {
              type: 'dropdown',
              label: p.name,
              to: `/${p.id}/`,
              position: 'left',
              items: [
                { type: 'docSidebar', sidebarId: 'main', docsPluginId: p.id, label: 'Docs' },
                { label: 'Blog', to: `/${p.id}/blog` },
              ],
            }
          : {
              type: 'docSidebar',
              sidebarId: 'main',
              docsPluginId: p.id,
              label: p.name,
              position: 'left',
            }),
        { type: 'docSidebar', sidebarId: 'main', label: 'About', position: 'right' },
        { type: 'search', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      copyright: `Last built ${builtAt} (UK time)${commitLink}`,
    },
    colorMode: { respectPrefersColorScheme: true },
  },
};
