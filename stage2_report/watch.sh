#!/bin/zsh
# Rebuild main.pdf every time main.tex or references.bib is saved.
# Usage: ./watch.sh      (stop with Ctrl+C)
cd "$(dirname "$0")" || exit 1

stamp() { stat -f %m main.tex references.bib 2>/dev/null | tr '\n' ' '; }

build() {
  echo "[$(date +%H:%M:%S)] building..."
  if tectonic main.tex 2>&1 | grep -E "^error|Overfull|undefined|Undefined"; then :; fi
  if [ -f main.pdf ]; then echo "[$(date +%H:%M:%S)] done, $(pdfinfo main.pdf 2>/dev/null | grep Pages)"; fi
}

last=""
while true; do
  now="$(stamp)"
  if [ "$now" != "$last" ]; then
    last="$now"
    build
  fi
  sleep 1
done
