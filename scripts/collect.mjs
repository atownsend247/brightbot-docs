// Pulls the docs folder from every repo listed in projects.json into ./projects/<id>/
// Usage: node scripts/collect.mjs            (clones/pulls each repo)
//        LOCAL_ROOT=~/code node scripts/collect.mjs   (copies from local checkouts instead,
//                                                      expects ~/code/<id>/<docsPath>)
// Blog posts come from <blogPath> (default "blog") and land in ./projects-blog/<id>/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const projects = JSON.parse(fs.readFileSync(path.join(root, 'projects.json'), 'utf8'));
const cacheDir = path.join(root, '.cache', 'repos');
const outDir = path.join(root, 'projects');
const blogOutDir = path.join(root, 'projects-blog');
const localRoot = process.env.LOCAL_ROOT;

fs.rmSync(outDir, { recursive: true, force: true });
fs.rmSync(blogOutDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(blogOutDir, { recursive: true });
fs.mkdirSync(cacheDir, { recursive: true });

const git = (args, cwd) => execFileSync('git', args, { cwd, stdio: 'inherit' });

let failures = 0;
for (const p of projects) {
  const dest = path.join(outDir, p.id);
  try {
    let src, blogSrc;
    if (localRoot) {
      src = path.join(localRoot, p.id, p.docsPath ?? 'docs');
      blogSrc = path.join(localRoot, p.id, p.blogPath ?? 'blog');
    } else {
      const repoDir = path.join(cacheDir, p.id);
      if (fs.existsSync(path.join(repoDir, '.git'))) {
        git(['fetch', '--depth=1', 'origin', p.branch], repoDir);
        git(['reset', '--hard', `origin/${p.branch}`], repoDir);
      } else {
        git(['clone', '--depth=1', '--branch', p.branch, p.repo, repoDir]);
      }
      src = path.join(repoDir, p.docsPath ?? 'docs');
      blogSrc = path.join(repoDir, p.blogPath ?? 'blog');
    }

    // Blog is optional; the site only shows a Blog entry for projects that have posts.
    if (fs.existsSync(blogSrc)) {
      fs.cpSync(blogSrc, path.join(blogOutDir, p.id), { recursive: true });
    }

    if (fs.existsSync(src)) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.mkdirSync(dest, { recursive: true });
      fs.writeFileSync(path.join(dest, 'index.md'),
        `# ${p.name}\n\nNo \`${p.docsPath ?? 'docs'}/\` folder in this repo yet.\n`);
    }
    // Make sure each project has a landing page for its navbar link.
    const hasIndex = ['index.md', 'index.mdx', 'README.md'].some(f => fs.existsSync(path.join(dest, f)));
    if (!hasIndex) {
      fs.writeFileSync(path.join(dest, 'index.md'), `---\nsidebar_position: 0\n---\n# ${p.name}\n`);
    }
    console.log(`✔ ${p.id}`);
  } catch (err) {
    failures++;
    console.error(`✘ ${p.id}: ${err.message}`);
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, 'index.md'), `# ${p.name}\n\nDocs could not be fetched on the last build.\n`);
  }
}

if (failures && process.env.STRICT === '1') process.exit(1);
