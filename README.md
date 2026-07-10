# Trickle

A web app to help you prioritize your tasks and focus on one thing at a time. You enter a prioritized task list and it displays one task at a time.

Features:
* "Urgent tasks" that move to the top of your list at a certain time
* Tasks can be "doable after" a certain time - if you get to them working through your list, you'll skip them until after they're doable
* (experimental) Projects (soon to be replaced by a subtasks feature) allows you to group all your work-related tasks under a "Work" project, for example.
* Everything other than your current "head task" is hidden, unless you are in "planning mode" (which is actually just a special kind of task!)
* An "activity log" showing your recent task activity (completed tasks, new tasks added, etc.)
* An extension system, powered by iframes. ✨

> [!IMPORTANT]
> Trickle v2 is now in development! See the [v2 README](./src/pages/v2/_src/README.md) for more info.

## Setting up

Trickle is a local-first application that stores your data in your browser's Origin Private File System (OPFS).

1. Install dependencies: `pnpm install`
2. Run the development server: `pnpm run dev`

## The codebase

This is an Astro app with Preact islands for the app pages. The main app's route is at [`/app`](./src/pages/app/index.astro).

Styles are provided by [`techstyle.css`](https://techstyle.danmercer.net). See [its readme](https://github.com/drmercer/techstyle?tab=readme-ov-file#readme) for more info on how to use it.

* `src/components/` is where Preact components currently live
* `src/db/hooks/` contains the Preact hooks for accessing the database from the frontend
* `src/pages/` is the Astro routes.
* `src/types/` contains the core TS types, like `Task`.
* `src/fn/` is for pure functions that operate on those types.
* `webext/` is an experimental Web Extension that adds extra features.

## Development

Run `pnpm run dev` to run the Astro dev server locally.
