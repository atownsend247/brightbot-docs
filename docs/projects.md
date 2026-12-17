---
sidebar_position: 2
---
# Projects

## `projects.json`

An array of entries, one per project:

```json
{
  "id": "inventory-system",
  "name": "Inventory System",
  "repo": "https://github.com/atownsend247/inventory-system",
  "branch": "main",
  "docsPath": "docs"
}
```

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | URL slug. Docs are served at `/<id>/`, the blog at `/<id>/blog`. Also the folder name under `LOCAL_ROOT`. |
| `name` | yes | Label in the navbar and on the home page card |
| `repo` | yes | Git URL to clone. Use HTTPS: the Jenkins build authenticates with a token, not an SSH key. |
| `branch` | yes | Branch to collect |
| `docsPath` | no | Docs folder inside the repo. Default `docs`. |
| `blogPath` | no | Blog folder inside the repo. Default `blog`. |

Changing the `id` changes every URL for that project.

## Registering a project

**From the project's pipeline (preferred).** Add a stage to the project's Jenkinsfile using the `registerDocs` step from `bb-jenkins-shared-lib`:

```groovy
stage('Register docs') {
  when { branch 'main' }
  steps { registerDocs() }   // optional: name:, docsPath:, id:, branch:, trigger:
}
```

It works out the repo, id, branch and display name from the build, adds or updates the entry in `projects.json`, pushes to this repo's `main`, and starts the hub job. If the entry is already correct, nothing is committed and the hub job isn't triggered. It needs the Jenkins credential `github-commit`, a token with write access to this repo.

**By hand.** Add the entry to `projects.json` and push. The next build picks it up.

Either way the hub must be able to read the project's repo: the `github-checkout` credential used by the build needs read access to it.

## Removing a project

Delete its entry from `projects.json` and push. Its pages disappear on the next build.
