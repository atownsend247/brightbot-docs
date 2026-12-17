// @ts-check
const fs = require('node:fs');
const path = require('node:path');
const projects = require('./projects.json');

// Projects with at least one blog post (collect.mjs copies <repo>/blog to projects-blog/<id>).
const hasPosts = dir => fs.existsSync(dir) &&
  fs.readdirSync(dir, { recursive: true }).some(f => /\.mdx?$/.test(String(f)));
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
      },
    ]),
  ],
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
    colorMode: { respectPrefersColorScheme: true },
  },
};
