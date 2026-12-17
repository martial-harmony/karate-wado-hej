#!/usr/bin/env bash
set -euo pipefail

scratch="$(mktemp -d)"
overlay="$scratch/cloudflare.yml"
trap 'rm -f "$overlay"; rmdir "$scratch"' EXIT
# Workers serves the site at the domain root, not the GitHub Pages project path.
# SITE_URL is optional; use the final Cloudflare origin for absolute SEO URLs.
ruby -ryaml -e 'puts({ "url" => ENV.fetch("SITE_URL", "").sub(%r{/+$}, ""), "baseurl" => "", "exclude" => ["wrangler.toml"] }.to_yaml)' > "$overlay"

BUNDLE_FROZEN=true bundle install
JEKYLL_ENV=production bundle exec jekyll build --config "_config.yml,$overlay"
