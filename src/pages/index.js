import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import projects from '../../projects.json';

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  const withBlog = new Set(siteConfig.customFields.blogProjectIds);

  return (
    <Layout title="Docs Hub">
      <main className="container margin-vert--xl">
        <h1>Project docs</h1>
        <div className="row">
          {projects.map(p => (
            <div key={p.id} className="col col--4 margin-bottom--lg">
              <div className="card padding--lg" style={{ height: '100%' }}>
                <h3 className="margin-bottom--xs">
                  <Link to={`/${p.id}/`}>{p.name}</Link>
                </h3>
                <small>{p.repo.replace(/^.*[:/]([^/]+\/[^/]+?)(\.git)?$/, '$1')}</small>
                <div className="margin-top--md">
                  <Link className="button button--primary button--sm margin-right--sm" to={`/${p.id}/`}>
                    Docs
                  </Link>
                  {withBlog.has(p.id) && (
                    <Link className="button button--secondary button--sm" to={`/${p.id}/blog`}>
                      Blog
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
