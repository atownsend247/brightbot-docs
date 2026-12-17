# Docs hub: Serving it from an LXC - Part 4

*~6 min read*

The build produces a folder of static files. Serving them needs almost nothing:
nginx in a small unprivileged Debian 13 LXC on Proxmox, 1 core, 256 MB of RAM
and 4 GB of disk. The interesting question was how the files get there.

## Option A: Jenkins builds, rsync delivers

If a Jenkins agent can reach the LXC over SSH, the pipeline is five stages:
set up Node, `npm ci`, collect, build, and `rsync -az --delete-after build/` to
the container. `--delete-after` removes files that are no longer part of the
site, but only once the new ones have transferred.

The job also runs on a 30-minute cron, so it picks up changes from projects that
don't trigger it themselves. It's set to never run concurrently, keep 20 builds
and time out after 20 minutes.

## Option B: the container builds itself

A Jenkins that lives outside the LAN can't reach the LXC at all. For that case I wrote the
reverse: the container pulls this repo and builds on its own, on a systemd timer.
Nothing needs to reach into my network.

The pieces are a service, a timer and a script. The script:

1. `git pull --ff-only` on the hub repo;
2. runs `npm ci` only if the hash of `package-lock.json` changed since last time;
3. runs collect and build;
4. rsyncs the result into the web root.

The timer fires two minutes after boot and every 30 minutes after the last run.
The service runs as an unprivileged `docs` user at low priority (`Nice=10`) with
a 20-minute limit.

The cost is size. The Docusaurus build is the heavy part, so I size a self-building container at 2 cores, 2 GB of RAM and 8 GB of disk, against 256 MB and 4 GB for serve-only.

I ship both, and one script, `deploy/setup-lxc.sh`, sets up either. With
`--build-here` it also installs Node and Git and the three systemd files.

## nginx

The config is short. The interesting parts:

```nginx
allow 127.0.0.1;
allow 10.0.0.0/8;
allow 172.16.0.0/12;
allow 192.168.0.0/16;
allow 100.64.0.0/10;   # Tailscale
deny  all;
```

That's the privacy model. There's no login: if you're on my LAN or my tailnet,
you can read the docs. If a project's docs shouldn't be readable by everyone on
the network, they don't belong in the hub.

Static assets under `/assets/` carry content hashes in their names, so they get
`Cache-Control: public, immutable` and a one-year expiry. HTML is `no-cache`, so a
fresh build is visible on the next request without clearing anything.

## What I'd do differently

The deploy isn't atomic. rsync overwrites files in place, so for a moment a
reader could get a mix of old and new. For a LAN docs site read by one person that
doesn't matter. If it did, the fix would be to build into a new timestamped
folder and switch a symlink.

Next: [Letting projects register themselves](05-letting-projects-register-themselves.md).
