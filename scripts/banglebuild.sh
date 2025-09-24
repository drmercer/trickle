#!/usr/bin/env bash

outfile=bin/trickle.app.js

pnpm run esbuild src/bangle/tricklebangleapp.ts --bundle --target=es6 \
  --supported:default-argument=false --supported:array-spread=false --supported:rest-argument=false --supported:object-rest-spread=false \
  --supported:destructuring=false \
  --external:Storage --external:Font* --external:locale --external:Layout \
  --outfile="$outfile" --format=esm

echo "removing esbuild's require proxy"
sed -e '/^var __require =/,/^});$/d' -e 's/__require/require/g' -i "$outfile"
