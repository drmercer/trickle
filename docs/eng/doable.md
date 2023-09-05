# Feature: marking tasks as "doable after {time}"

Examples:

* "Doable after {time}"

This is related to the "urgent at" feature, which is [documented here](./urgent.md).

## Behavior goals

Must-haves (MH):

1. If a task is not doable, it doesn't show up as the active task until after it's doable.
2. We don't interrupt the user when a task becomes doable (that's what "urgent" is for).
3. If a task is urgent, it's always considered doable.

Nice-to-haves (NH):

1. If a task is "skipped" because it's not doable, but then the user stops working on that project for a while, the task becomes doable, and the user works on the project again, the task should be surfaced first. (Priority should be preserved.)
2. If a task is "skipped" because it's not doable, but then it **becomes doable** and then the user stops working on that project for a while, when the user works on the project again, the task should be surfaced first.

## Thoughts

Initial thoughts about NH 1 and 2 (outdated, see below):

~~This would require either (1) moving the task back to the top or (2) not moving it down in the first place, and instead just showing the first doable task in focus mode. 1 is difficult because I'd have to somehow track where the task was. 2 is difficult because I want to avoid interrupting the user, so I'd have to move the task down once it is doable.~~

The state change we care about is not the time itself, but rather **changing the active task in that project** after the doable time.

Along those lines, NH 1 and 2 mean that we **shouldn't reorder anything** when the task isn't doable _or_ when it becomes doable. We just want to filter out not-doable or recently-doable tasks from the "active task" until the active task changes.

💡 Idea: When a mutation happens, first check if the active task is changing, then somehow mark all doable tasks as "don't filter me out anymore". 🤔 Maybe set `task.doable.appliedAt` to the time of the active task change? Then just check if `task.doable.appliedAt >= task.doable.at` to see if we can show a task.
* Ooooo this means we don't need the current time when calculating the head task. 🤩
