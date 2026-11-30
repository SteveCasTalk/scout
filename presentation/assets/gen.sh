#!/bin/zsh
# Usage: gen.sh <output png relative to presentation/> "<subject prompt>" [extra reference images...]
# Always attaches the approved comic Steve sheet as the style reference.
out=$1; subject=$2; shift 2
cd "$(dirname $0)/.."
refs=(-i assets/style-test/steve-comic.png)
for r in "$@"; do refs+=(-i "$r"); done
codex exec -s workspace-write --skip-git-repo-check -C "$PWD" "${refs[@]}" -o "${out%.png}.log" \
"Use your image generation tool to create ONE image and save it as PNG at $out (create no other files).

Art style: match the attached comic/manga character sheet exactly: bold black ink lines, light screentone shading, soft warm color wash, off-white paper background, friendly and funny, never mean. Keep proportions and line weight consistent with the reference.

$subject" < /dev/null
