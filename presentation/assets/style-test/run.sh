#!/bin/zsh
# Usage: run.sh <style-key> "<style description>"
key=$1; style=$2
cd "$(dirname $0)/../.."
codex exec -s workspace-write --skip-git-repo-check -C "$PWD" -i assets/ref/steve.jpg \
  -o "assets/style-test/$key.log" \
"Use your image generation tool to create ONE image and save it as PNG at assets/style-test/steve-$key.png (create no other files).

Subject: a character sheet for 'Steve', a young, lovably lazy mobile app developer, based on the attached photo. Keep his recognizable features: voluminous messy curly brown hair, half-rim silver glasses, large black over-ear headphones, olive-green crew-neck t-shirt, round friendly face. Make him a flattering, likeable cartoon, never mocking. No text logo on the shirt.

Style: $style

Layout (16:9, plain light background): left half = full-body turnaround (front, three-quarter, side). Right half = a 3x2 grid of head-and-shoulders expressions: sleepy/yawning, smug 'works on my phone', panicked, defeated under paper tickets, amazed, happy thumbs-up. Small clean caption under each expression with that word. Consistent proportions across all poses." < /dev/null
