#!/bin/sh
# Deploy the Playback website in site/ to its own Vercel project, "playback-ux". It is plain files:
# there is no build step. Needs the Vercel CLI, signed in. Pass --prod to publish; without it you get a
# preview address to check first.
set -eu
cd "$(dirname "$0")/../site"
vercel link --yes --project playback-ux > /dev/null
vercel deploy --yes "$@"
