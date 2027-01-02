#!/usr/bin/env bash
set -euo pipefail

# Assemble the existing demo and distribution alongside the docs for Starlight Kit.
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ $# -ne 1 || -e "$1" || -L "$1" ]]; then
  echo "Usage: $0 NEW_OUTPUT_DIRECTORY" >&2
  exit 1
fi
output="$1"
mkdir -- "$output"
output="$(cd -- "$output" && pwd)"
case "$output/" in
  "$root/assets/"*|"$root/website/"*|"$root/demo/"*|"$root/dist/"*)
    echo "Output must be outside source and build directories." >&2
    rmdir -- "$output"
    exit 1
    ;;
esac

cd -- "$root"
bun run build
cp -R website/content website/site.json "$output/"
cp CHANGELOG.md CHANGELOG.ja.md "$output/"
cp -R assets "$output/"
bun scripts/prepare-playground.js "$output/content/_components/playground-markup.json"
bun -e 'import { version } from "./package.json"; console.log(JSON.stringify({ version }))' > "$output/content/_components/build-version.json"
cp demo/style-presets.js "$output/content/_components/"
mkdir -p -- "$output/public"
cp -R demo dist LICENSE "$output/public/"
