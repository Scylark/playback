#!/bin/sh
# Rebuild the dashboard with sample data (no database, no sign-in) and deploy it to the public demo,
# https://playback-dashboard-demo.vercel.app (Vercel project "recap-demo"). Needs the Vercel CLI, signed in.
set -eu
cd "$(dirname "$0")/../dashboard"
npm run build:demo
cp vercel.json dist-demo/vercel.json   # the same security headers as a real dashboard
cd dist-demo
vercel link --yes --project recap-demo > /dev/null
vercel deploy --prod --yes
