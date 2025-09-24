# Experimental Trickle web extension

Currently, this extension does "focus-first browser tabs" inspired by the principles in [this blog post](https://danmercer.net/p/focus-first-tech).

## Installing

You [can download the latest build here](https://trickle.danmercer.net/experimental/tricklewebext.zip). Then unzip it and load is an an "unpacked extension" in your Chromium-based browser.

## Development

Run `pnpm run webext:dev` to start TS in watch mode. Then install the `webext/` directory in your Chromium-based browser as an unpacked extension.

## Implementation

 It communicates with the main app using postMessage. There are shared types at
