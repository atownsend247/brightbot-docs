import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import projects from '../../projects.json';

export default function Home() {
  return (
    <Layout title="Docs Hub">
      <main className="container margin-vert--xl">
        <h1>Project docs</h1>
        <div className="row">
          {projects.map(p => (
            <div key={p.id} className="col col--4 margin-bottom--lg">
              <Link to={`/${p.id}/`} className="card padding--lg" style={{ height: '100%' }}>
                <h3>{p.name}</h3>
                <small>{p.repo.replace(/^.*[:/]([^/]+\/[^/]+?)(\.git)?$/, '$1')}</small>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
