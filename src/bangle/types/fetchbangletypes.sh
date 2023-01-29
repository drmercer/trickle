#!/usr/bin/env bash

cd $(dirname "$0")

commit=bddef2ef0f87a2e4e2e3a6da8f7fccd24969b50c

wget "https://raw.githubusercontent.com/espruino/BangleApps/$commit/typescript/types/main.d.ts" -O main.d.ts
wget "https://raw.githubusercontent.com/espruino/BangleApps/$commit/typescript/types/other.d.ts" -O other.d.ts
