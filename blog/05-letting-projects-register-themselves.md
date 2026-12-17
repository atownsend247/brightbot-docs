# Docs hub: Letting projects register themselves - Part 5

*~5 min read*

Adding a project to the hub meant editing `projects.json` in this repo by hand.
That's easy to forget, and it's the wrong direction: the project should say "I
have docs", rather than the hub having to be told.

## The step

I put a `registerDocs` step in the shared Jenkins library, so a project opts in
with four lines:

```groovy
stage('Register docs') {
  when { branch 'main' }
  steps { registerDocs() }
}
```

Everything is inferred from the build if not given. The repo URL comes from
`env.GIT_URL`, the id from the repo name, the branch from `env.BRANCH_NAME` and
the display name from the id (`inventory-system` becomes `Inventory System`).
Each can be overridden with an argument, and `docsPath` defaults to `docs`.

## What it does

1. Clones this repo with a token that has write access to it.
2. Parses `projects.json`, adds or updates the entry, and compares.
3. If nothing changed, stops. No commit, no trigger.
4. If it did, commits as "register <id> docs", pushes to `main`, and starts the
   hub job so the docs show up without waiting for the timer.

Step 3 is the one that matters, because the stage runs on every build of every
project. Without it, every build in every project would add a commit here and start
a hub rebuild. Because it only writes when the entry differs, a project that's
already registered costs one shallow clone.

## Races

Several projects can build at once, so the push can lose a race. The step
clones fresh on each attempt, so a retry re-reads the latest `projects.json`
and re-applies its change on top, rather than rebasing a stale one. It tries
three times, then fails the stage with a clear error.

## What it needs

- A Jenkins credential called `github-commit` (username with password), a token
  with *Contents: write* on this repo only.
- The hub's own `github-checkout` credential must be able to read the project's
  repo, or the first collect will produce a "could not be fetched" page. That
  page is how I find out I forgot.

The registration commits are how the project list grew: `ssm-credentials-provider`,
`bb-jenkins-shared-lib` and `jenkins-jobs` all arrived as automated commits from
Jenkins rather than edits from me.

Next: [A blog for every project](06-a-blog-for-every-project.md).
