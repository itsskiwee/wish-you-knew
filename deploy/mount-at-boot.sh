#!/bin/sh
# Mount the USB hard drive at boot, before Docker starts, at the same path devmon uses.
# Run once with sudo. Backs up /etc/fstab first and checks the result before finishing.
set -e
UUID=$(blkid -s UUID -o value /dev/sda1)
[ -n "$UUID" ] || { echo "no UUID for /dev/sda1"; exit 1; }
if grep -q "$UUID" /etc/fstab; then echo "already in /etc/fstab"; exit 0; fi
cp /etc/fstab /etc/fstab.bak-wish-you-knew
echo "UUID=$UUID /media/devmon/MEDIA ext4 defaults,noatime,nofail,x-systemd.before=docker.service 0 2" >> /etc/fstab
if ! findmnt --verify --tab-file /etc/fstab; then
  cp /etc/fstab.bak-wish-you-knew /etc/fstab
  echo "fstab check failed, restored the backup"; exit 1
fi
systemctl daemon-reload
mount -a
findmnt /media/devmon/MEDIA
echo MOUNT-AT-BOOT-OK
