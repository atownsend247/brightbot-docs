# Docs hub: Collecting docs from many repos - Part 2

*~6 min read*

The collect step is about 60 lines of Node with no dependencies beyond `git`.
For each entry in `projects.json` it gets the repo's docs into a folder the
site build can read. Most of the work in it is deciding what should happen when
something goes wrong.

## The happy path

For a project with id `inventory-system`, collect:

1. clones the repo into `.cache/repos/inventory-system` with `--depth=1`, or, if
   that clone exists, fetches the branch and hard-resets to it;
2. copies its `docs/` folder to `projects/inventory-system/`.

The cache means a run on the build machine only transfers what changed. The
shallow clone means a repo with a long history costs nothing extra.

At the start of each run the script deletes the whole `projects/` folder. Nothing
there is ever edited, and a project removed from `projects.json` should vanish
from the site, not linger from a previous run.

## Working locally without cloning

When I'm writing docs, I don't want to push and wait for a build. Setting
`LOCAL_ROOT=~/code` tells collect to skip git and copy from
`~/code/<id>/docs` instead:

```bash
LOCAL_ROOT=~/code npm run collect
npm start
```

That works because the project id is also the checkout's folder name, a
convention I'd rather keep than configure.

## When something is missing

Three situations, three behaviours:

| Situation | What collect does |
|---|---|
| Repo has no `docs/` folder | Writes a placeholder page saying so |
| Docs folder has no landing page | Writes a minimal `index.md` with the project name |
| Clone or fetch fails | Logs the error, writes a "could not be fetched" page, carries on |

The principle is that a problem in one project should be visible on that
project's page, not fatal for the site. A repo I've just registered and not
written docs for yet still gets a navbar entry and a placeholder, which also
shows me the registration worked.

The landing page rule exists for a boring reason: the navbar link for each
project points at its docs root, and Docusaurus has nothing to show there unless
there's an `index.md`, `index.mdx` or `README.md`.

For a build where I'd rather fail than publish a placeholder, setting `STRICT=1`
makes the script exit non-zero if any project failed. I don't use it on the
scheduled build, because a stale-but-whole site is better than no new site.

## Authentication

This took a few attempts. The first version cloned over SSH, with the Jenkins
`sshagent` step supplying a key. That meant repo URLs like `git@github.com:...`
and an agent to keep running.

I replaced it with a GitHub token and HTTPS. The Jenkinsfile passes the
credential to git entirely through environment variables:

```bash
export GIT_CONFIG_COUNT=1
export GIT_CONFIG_KEY_0=credential.helper
export GIT_CONFIG_VALUE_0='!f() { echo username=$GIT_USER; echo password=$GIT_TOKEN; }; f'
npm run collect
```

Git reads `GIT_CONFIG_COUNT` and its `KEY_n` and `VALUE_n` variables as
configuration, so the helper exists only for that process. No `~/.gitconfig` is
modified, no key file is written, and the token shows up in no URL. One token that can read every project is also easier to rotate than a deploy key per repo.

(I briefly rewrote SSH URLs to HTTPS with an `insteadOf` setting through the same
variables, then dropped it once `projects.json` used HTTPS URLs directly.)

Next: [One Docusaurus instance per project](03-one-docusaurus-instance-per-project.md).
