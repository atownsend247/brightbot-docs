// @ts-check
const projects = require('./projects.json');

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
        indexBlog: false,
        docsRouteBasePath: ['hub', ...projects.map(p => p.id)],
        docsDir: ['hub', ...projects.map(p => `projects/${p.id}`)],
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
  plugins: projects.map(p => [
    '@docusaurus/plugin-content-docs',
    {
      id: p.id,
      path: `projects/${p.id}`,
      routeBasePath: p.id,
      sidebarPath: require.resolve('./sidebars.js'),
      editUrl: undefined,
    },
  ]),
  themeConfig: {
    navbar: {
      title: 'Docs Hub',
      items: [
        ...projects.map(p => ({
          type: 'docSidebar',
          sidebarId: 'main',
          docsPluginId: p.id,
          label: p.name,
          position: 'left',
        })),
        { type: 'docSidebar', sidebarId: 'main', label: 'About', position: 'right' },
        { type: 'search', position: 'right' },
      ],
    },
    colorMode: { respectPrefersColorScheme: true },
  },
};
