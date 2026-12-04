#!/usr/bin/env sh
# Run the Astro dev server and expose it over Tailscale HTTPS (tailnet only).
# Uses a dedicated HTTPS port so any existing `tailscale serve` config on 443 is left alone.
set -e

PORT="${PORT:-4321}"

if ! command -v tailscale >/dev/null 2>&1; then
  echo "tailscale CLI not found" >&2
  exit 1
fi

cleanup() {
  tailscale serve --https="$PORT" off >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

tailscale serve --bg --https="$PORT" "$PORT"
# Bind IPv4 loopback explicitly: "localhost" can resolve to ::1, which tailscale serve does not proxy to.
astro dev --host 127.0.0.1 --port "$PORT" "$@"
