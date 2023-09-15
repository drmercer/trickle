#!/usr/bin/env bash

cd $(dirname "$0")

commit=bddef2ef0f87a2e4e2e3a6da8f7fccd24969b50c

fetch_file() {
  local file="$1"
  if ! [ -f "$file" ]; then
    curl "https://raw.githubusercontent.com/espruino/BangleApps/$commit/typescript/types/$file" > "$file"
  fi
}

fetch_file main.d.ts
fetch_file other.d.ts

echo "Done fetching bangle types"
