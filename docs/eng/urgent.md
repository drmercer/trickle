# "Urgent at" feature

## Implementation and reasoning

Use useEffect to trigger the necessary changes at the right time. Compute the list of tasks that need to be moved to "now", then when that list is non-empty, fire the updates necessary to move them.

1. Sort all urgent tasks by their urgent time.
2. If any tasks are urgent now, push them to the top, and play a sound.

[Source](../../src/hooks/urgent.ts)

## What I didn't do

Make the current list a pure function of (plannedTasks, urgentTasks, currentTime). It sounds nice in theory, but falls apart when the user wants to postpone an urgent task, especially when you introduce an "urgent soon" feature.

## Improvements

* To let the user postpone an "urgent now" task, just set a flag on a task when auto-moving it, so we know not to auto-move it again.

* When user advances to the next task, pull up an upcoming urgent task
