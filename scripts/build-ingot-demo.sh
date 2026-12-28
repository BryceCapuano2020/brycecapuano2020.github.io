#!/usr/bin/env bash
set -euo pipefail

site="$(cd "$(dirname "$0")/.." && pwd)"
source="$(cd "$1" && pwd)"
release="$2"
base=/ingot/demo/
out="$site/ingot/demo"

git -C "$source" checkout -q --detach "$release"
(cd "$source" && npm ci --no-audit --no-fund)
(cd "$source/apps/web" && npx vite build --base="$base" --outDir "$out" --emptyOutDir)

sed -i.bak "s#src=\"/assets/#src=\"${base}assets/#g" "$out/index.html"
grep -rlF '/demo-duplicates.json' "$out/assets" | while read -r file; do
  sed -i.bak "s#/demo-duplicates.json#${base}demo-duplicates.json#g" "$file"
done
find "$out" -name '*.bak' -delete
rm -f "$out/_headers"

if grep -qE '(src|href)="/assets/' "$out/index.html"; then
  echo "index.html still points at the root of the site" >&2
  exit 1
fi
printf '%s\n' "$release" > "$site/ingot/release.txt"
