# Security: Wish You Knew on a home server

This runs on a machine in your house, so there are two jobs: keep the site up under load and attack,
and make sure nothing leads an attacker back to your home connection.

## How it's protected

```
visitor ─HTTPS─> Cloudflare (DDoS, WAF, rate limits, bots) ─outbound tunnel─> cloudflared ─> Caddy ─> app / 2 Supabase APIs
```

- **No inbound ports.** cloudflared dials *out* to Cloudflare; the router forwards nothing. Visitors and
  DNS only ever see Cloudflare's IPs, never yours. This is the most important property: keep it.
- **One front door (Caddy).** Public paths: the site, plus `/sb/rest/v1/*` and `/sb/realtime/v1/*`.
  Read and insert only (GET/POST); database functions (`/rpc`) and the API schema listing are closed;
  request bodies are capped (16 KB on the database, 1 MB on the site). Security headers on everything.
  Access logs carry the real visitor IP: `docker compose logs proxy`.
- **Database rules (RLS).** Browsers can read published notes and add notes to active moments, nothing else.
  Sign-ups are off and the auth/admin APIs aren't reachable from outside.
- **Containers:** no privilege escalation, log files capped (a flood can't fill the disk).
- **Ports:** Postgres/pooler are localhost-only. Studio (`:8000`) and `:8088` are IPv4 home-network only.

## 1. Apply the changes on the server

```
cd ~/wish-you-knew/deploy && docker run --rm -v "$PWD/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2-alpine caddy validate --config /etc/caddy/Caddyfile
cd ~/wish-you-knew/supabase && docker compose up -d
cd ~/wish-you-knew/deploy && docker compose --profile tunnel up -d
sudo ~/wish-you-knew/deploy/harden-host.sh
```

`harden-host.sh` turns on the firewall (home network + Tailscale only), switches SSH to keys only,
adds fail2ban, automatic security updates and kernel network hardening. Run it from home or over
Tailscale, and test a new SSH login before closing your current one.

Check: `ss -tlnp` should show 5432/6543 on `127.0.0.1` only, and no `[::]:8000` / `[::]:8088`.

## 2. Cloudflare dashboard (where the real attack protection lives)

All public traffic passes through Cloudflare, so rate limits and bot blocking belong there.

- **DNS:** the only record for the site is the tunnel's CNAME, **proxied** (orange cloud). No A/AAAA
  records with your home IP, ever, on any subdomain. No MX record pointing home.
- **SSL/TLS:** Always Use HTTPS on; Minimum TLS 1.2; HSTS on (6 months+).
- **Security > WAF > Rate limiting rules** (free plan allows one):
  - If: `http.request.method eq "POST" and starts_with(http.request.uri.path, "/sb/rest/v1/notes")`
  - Counting by IP, **5 requests per 10 seconds** → **Block** for 10 seconds (raise the limit on paid plans).
- **Security > WAF > Custom rules:** Block `not http.request.method in {"GET" "HEAD" "POST" "OPTIONS"}`
- **Security > Bots:** Bot Fight Mode on.
- **Security > Settings:** Security Level *Medium*; browser integrity check on.
- **Emergency:** Overview → **Under Attack Mode** puts a challenge in front of every visitor. Turn it
  on during a flood, off afterwards.
- Turn on login 2FA for your Cloudflare account. The tunnel token in `deploy/.env` = control of your
  site's traffic: never commit or share it, rotate it in Zero Trust if it leaks.

## 3. Keep your home location private

- **Router:** no port forwards; **UPnP off**; IPv6 inbound firewall on (check the router's settings:
  this server has a public IPv6 address). Change the router's admin password from the default.
- **Isolate the server.** If the site were ever compromised, the attacker would be inside your home
  network next to your laptops and phones. Best practice: put the server on its own network (a guest
  Wi-Fi/VLAN with client isolation) and do admin over Tailscale instead of the LAN.
- **No server-side fetching of user input.** Today the site never fetches a URL a visitor supplies.
  Keep it that way: link previews, "import from URL" or remote images fetched by the server would
  reveal your home IP to whoever owns that URL.
- **Never send email from this server.** Mail headers carry the sending IP. Use a provider (Resend,
  Postmark, SES) if the site ever sends mail.
- **Domain WHOIS:** registrant privacy on (Cloudflare Registrar redacts by default).
- **Uploads**, if ever added: strip EXIF (photos carry GPS coordinates).
- Don't post screenshots of Studio, `docker ps`, router pages or `ip addr` publicly.

## 4. Ongoing

- `cd ~/wish-you-knew/deploy && docker compose pull && docker compose up -d` monthly (Caddy, cloudflared).
- Supabase: follow `supabase/update.sh` releases; Next.js: keep `next` current (`npm outdated` in app/).
- Watch: `docker compose logs --tail 200 proxy`, `sudo fail2ban-client status sshd`, Cloudflare
  Security > Events.
- Back up the database off this machine (the USB drive is a single point of failure):
  `docker exec supabase-db pg_dump -U postgres -Fc postgres > wish-$(date +%F).dump`, kept somewhere else.

## Not done yet

- **Spam floods.** Anyone can post a note without logging in, and notes are published at once.
  The Cloudflare rate limit is the first line; a database-level throttle (per-IP and an overall
  ceiling) and Cloudflare Turnstile on the note form would stop scripted posting even when the
  attacker rotates IPs. Notes could also start as `hidden` until reviewed.
- **Content-Security-Policy** header: needs testing against Next.js's inline scripts before turning on.
