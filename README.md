# Trickle

[trickle.danmercer.net](https://trickle.danmercer.net/)

A web app to help you prioritize your tasks and focus on one thing at a time. You enter a prioritized task list and it displays one task at a time as you work through them.

Features:
* "Urgent tasks" that move to the top of your list at a certain time
* Tasks can be "doable after" a certain time - if you get to them working through your list, you'll skip them until after they're doable
* Everything other than your current "head task" is hidden, unless you are in "planning mode" (which is actually just a special kind of task!)
* An "activity log" showing your recent task activity (completed tasks, new tasks added, etc.)
* An [extension system](src/pages/docs/extensions.md), powered by iframes! Extensions can do a few different things:
  * Read your current active task and react when it changes
  * Provide a way to import tasks from external sources
  * Watch external events, which you can then map into tasks in your plan

Trickle is a local-first application that stores your data in your browser; you don't need an account.

## Local development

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
