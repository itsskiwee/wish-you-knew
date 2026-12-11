# Wish You Knew: self-hosted deployment

Everything lives on the USB hard drive: `/media/devmon/MEDIA/wish-you-knew`
(`~/wish-you-knew` on the server is a symlink to it). Docker images stay on the internal NVMe.

```
wish-you-knew/
  supabase/   self-hosted Supabase (docker compose project "supabase"). Secrets in supabase/.env
  app/        Next.js source, built into an image by deploy/
  deploy/     website + Caddy proxy + Cloudflare tunnel (compose project "wish-you-knew"). ANON_KEY in deploy/.env
```

Don't rename `supabase/`: the proxy joins its network, `supabase_default`.

## How traffic flows

```
browser -> Cloudflare tunnel -> proxy (Caddy, container port 80, host port 8088)
             /            -> app:3000 (Next.js)
             /sb/rest/v1/*, /sb/realtime/v1/*  -> supabase-envoy:8000 (only these two)
```

The site finds the database at `/sb` on whatever domain serves it, so changing domain needs no rebuild.

Security (firewall, SSH, Cloudflare rules, keeping your home IP private): see `SECURITY.md`.

## Connecting a domain (Cloudflare named tunnel)

1. Add the domain to Cloudflare. Zero Trust > Networks > Tunnels > create a tunnel (cloudflared).
2. Public hostname: your domain, service **`http://proxy:80`** (cloudflared runs inside this compose
   project). If you run cloudflared on the host instead, use `http://localhost:8088`.
3. On the server, add `TUNNEL_TOKEN=...` to `deploy/.env`, then:
   ```
   cd ~/wish-you-knew/deploy
   docker compose --profile tunnel up -d tunnel
   docker compose --profile quick stop quick-tunnel && docker compose --profile quick rm -f quick-tunnel
   ```

Do **not** point the tunnel at:
- `:3000` (the app directly): pages load but every `/sb` call 404s ("Couldn't reach the notes").
- `:80` on the host: that's CasaOS.
- `:8000`: that exposes the whole Supabase gateway, admin APIs included.

## Deploying changes

`app/` is a git checkout of https://github.com/itsskiwee/wish-you-knew (branch `main`).
Push to GitHub, then on the server:

```
~/wish-you-knew/deploy/update.sh
```

It pulls `main` and rebuilds the website. New database files in `supabase/` still need running
once in Supabase Studio's SQL editor.

## Everyday commands

```
cd ~/wish-you-knew/supabase && docker compose ps            # database stack
cd ~/wish-you-knew/deploy   && docker compose ps            # site, proxy, tunnel
cd ~/wish-you-knew/deploy   && docker compose up -d --build # rebuild without pulling
```

Supabase Studio (admin, home network only): `http://10.0.0.46:8000`, user `supabase`,
password = `DASHBOARD_PASSWORD` in `supabase/.env`. Hide a bad note: Table Editor > notes > status = `hidden`.

Never run `docker compose down -v` in `supabase/`: the `db-config` volume holds the database's encryption key.

## The hard drive

The database refuses to start if the drive isn't mounted (`supabase/docker-compose.override.yml`,
a copy is in `deploy/supabase-compose.override.yml`),
rather than creating an empty database on the internal disk. `/etc/fstab` mounts the drive before
Docker starts (see `mount-at-boot.sh`). If the site is down after a reboot, check `findmnt /media/devmon/MEDIA`.
