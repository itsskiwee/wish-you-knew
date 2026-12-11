#!/bin/sh
# Harden the home server that runs Wish You Knew. Run once with sudo, from the home network
# or over Tailscale:   sudo ~/wish-you-knew/deploy/harden-host.sh
#
# What it does (each step is safe to re-run):
#   1. Firewall (ufw): nothing gets in except from the home network (LAN_CIDR) and Tailscale.
#      This also closes this machine's public IPv6 address to SSH, Samba, CasaOS, Syncthing.
#   2. SSH: keys only, no root login, few attempts. Refuses if you have no SSH key set up.
#   3. fail2ban: bans IPs that keep failing SSH logins.
#   4. Automatic security updates (unattended-upgrades).
#   5. Kernel network settings from the CIS benchmark (no redirects, no source routing, SYN cookies).
#
# The public website does not need any open port: it leaves through the Cloudflare tunnel.
set -eu

LAN_CIDR="${LAN_CIDR:-10.0.0.0/24}"
LAN_IF="${LAN_IF:-wlp4s0}"
ADMIN_USER="${SUDO_USER:-itsskiweee}"

[ "$(id -u)" -eq 0 ] || { echo "run with sudo"; exit 1; }
say() { printf '\n== %s\n' "$*"; }

say "1. Firewall (ufw)"
apt-get install -y ufw >/dev/null
ufw --force reset >/dev/null           # start from a known state; old rules are backed up by ufw
ufw default deny incoming
ufw default allow outgoing
ufw default deny routed                # Docker manages its own forwarding rules; this doesn't touch them
ufw allow in on "$LAN_IF" from "$LAN_CIDR" comment 'home network'
ufw allow in on tailscale0 comment 'tailscale'
ufw logging low
ufw --force enable
ufw status verbose

say "2. SSH: keys only"
KEYS="/home/$ADMIN_USER/.ssh/authorized_keys"
if [ -s "$KEYS" ]; then
  cat > /etc/ssh/sshd_config.d/10-hardening.conf <<'EOF'
# Wish You Knew server hardening (deploy/harden-host.sh)
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AuthenticationMethods publickey
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
  if sshd -t; then
    systemctl reload ssh 2>/dev/null || systemctl restart ssh
    echo "sshd: password logins off. Your existing session stays open; test a NEW login before closing it."
  else
    rm /etc/ssh/sshd_config.d/10-hardening.conf
    echo "sshd config test failed: change removed, SSH untouched"
  fi
else
  echo "SKIPPED: $KEYS is empty. Add your public key first (ssh-copy-id), then re-run, or you'd be locked out."
fi

say "3. fail2ban"
apt-get install -y fail2ban >/dev/null
cat > /etc/fail2ban/jail.d/sshd.local <<EOF
[sshd]
enabled  = true
backend  = systemd
maxretry = 4
findtime = 10m
bantime  = 1h
bantime.increment = true
ignoreip = 127.0.0.1/8 ::1 100.64.0.0/10
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban
fail2ban-client status sshd || true

say "4. Automatic security updates"
apt-get install -y unattended-upgrades >/dev/null
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
systemctl enable --now unattended-upgrades

say "5. Kernel network settings"
cat > /etc/sysctl.d/60-wish-you-knew-hardening.conf <<'EOF'
# CIS-style network hardening. ip_forward is left alone: Docker needs it.
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0
net.ipv4.conf.all.log_martians = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
# Loose reverse-path filtering: strict mode breaks Tailscale.
net.ipv4.conf.all.rp_filter = 2
# IPv6 privacy addresses: outgoing connections don't carry the network card's MAC-derived address.
net.ipv6.conf.all.use_tempaddr = 2
net.ipv6.conf.default.use_tempaddr = 2
kernel.kptr_restrict = 2
kernel.dmesg_restrict = 1
EOF
sysctl --system >/dev/null

say "Done"
echo "Open ports now (Docker ports are listed separately; ufw does not govern those):"
ss -tlnH | awk '{print $4}' | sort -u
echo HARDEN-HOST-OK
