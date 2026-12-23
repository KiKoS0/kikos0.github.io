#!/bin/sh
set -eu

if [ "${CF_PAGES_BRANCH:-master}" = master ]; then
    zola build
else
    zola build --base-url "${CF_PAGES_URL:?Missing Cloudflare preview URL}"
fi

# Pages already prioritizes redirects over files. Drop Netlify's force marker.
sed 's/301!$/301/' static/_redirects > public/_redirects
