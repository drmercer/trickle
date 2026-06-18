# Trickle v2

Trickle v2 is a re-imagining of Trickle that uses a markdown file as its data store.

## Features

- **Markdown-based**: Your tasks are stored in a simple markdown file on your computer.
- **Local-first**: Uses the Web File System API to read and write directly to your local files.
- **Privacy-focused**: Your data stays on your machine.
- **Real-time**: Watches your file for changes and updates the app automatically.

## Technical Details

- Built with React/Preact and Astro.
- Uses the Web File System Access API for local file access.
- Uses the Origin Private File System (OPFS) as a fallback/starting point.
- Stores file handles in IndexedDB using `idb-keyval`.
- Styles powered by [techstyle](https://techstyle.danmercer.net).
