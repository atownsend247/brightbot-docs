---
sidebar_position: 4
---
# Deployment

The site is static files behind nginx in an unprivileged Debian 13 LXC. There are two ways to get the files there. Pick one per container.

| | Option A: Jenkins | Option B: build on the LXC |
|---|---|---|
| Who builds | A Jenkins agent | The container itself |
| How it gets there | `rsync` over SSH | Local copy |
| Container size | 1 core, 256 MB, 4 GB | 2 cores, 2 GB, 8 GB |
| Use when | Jenkins can reach the LAN | Jenkins is cloud-hosted and can't |
| Rebuild trigger | Every 30 min, plus project pipelines | systemd timer, every 30 min |

## Setting up the container

Copy `deploy/` into the LXC and run as root:

```bash
bash deploy/setup-lxc.sh                # option A
bash deploy/setup-lxc.sh --build-here   # option B
```

The script installs nginx and rsync, creates an unprivileged `docs` user that owns `/var/www/docs-hub`, installs the nginx site, and removes the default one. With `--build-here` it also installs Git and Node, and the build script and systemd units. It prints the remaining steps for whichever option you chose.

## nginx

[deploy/nginx-docs-hub.conf](https://github.com/atownsend247/brightbot-docs/blob/main/deploy/nginx-docs-hub.conf):

- Allows only loopback, RFC 1918 ranges and Tailscale's `100.64.0.0/10`, and denies everyone else. Tighten the `allow` lines to your own subnet if you want.
- Uses `try_files $uri $uri/ $uri.html =404`.
- Caches `/assets/` for a year as immutable (the files are content-hashed); HTML is `no-cache` so a new build shows up straight away.

## Option A: Jenkins

The [Jenkinsfile](https://github.com/atownsend247/brightbot-docs/blob/main/Jenkinsfile) loads `bb-jenkins-shared-lib`, runs `setupNode`, and then:

1. `npm ci`
2. `npm run collect`, with the `github-checkout` credential (username and token) passed to git through a credential helper set in environment variables, so no key or config file is written to disk
3. `npm run build`
4. `rsync -az --delete-after build/` to `$DOCS_HOST:$DOCS_DEST`

It runs on a 30-minute cron, never concurrently, keeps 20 builds and times out after 20 minutes. Set `DOCS_HOST` in the Jenkinsfile to the container's `user@address`, and put the public key of the SSH key Jenkins uses for the rsync into `/home/docs/.ssh/authorized_keys`.

To rebuild as soon as a project's docs change, end that project's pipeline with a step that starts the hub job when `docs/` or `blog/` changed.

## Option B: build on the LXC

[build-and-publish.sh](https://github.com/atownsend247/brightbot-docs/blob/main/deploy/build-on-lxc/build-and-publish.sh) is installed as `/usr/local/bin/docs-hub-build` and run by a systemd service as the `docs` user. It pulls this repo (`--ff-only`), reinstalls dependencies only when `package-lock.json` has changed, collects, builds and rsyncs `build/` to the site folder.

The `docs` user needs read access to the project repos (a deploy key or machine user). Then:

```bash
systemctl start docs-hub-build              # build now
journalctl -u docs-hub-build -f             # watch it
systemctl start docs-hub-build.timer        # every 30 minutes
systemctl list-timers docs-hub-build.timer  # next run
```

## Rolling back

There is no versioned release folder: each publish overwrites the site in place with `rsync --delete-after`, which removes stale files only once the transfers are done. To roll back, revert the change that broke the site (in this repo, or in the project whose docs broke) and let the next build run, or start it by hand.
