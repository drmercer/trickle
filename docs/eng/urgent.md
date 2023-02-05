# Feature: automatic, time-triggered changes

Examples:

* "Urgent at {time}"
* "Doable after {time}" (not implemented yet)
* "Ends at {time}" (not implemented yet)

## Behavior

Questions to answer (pure functions!):
1. Given the current time, when is the next automated change to the user's plan?
    * (Will eventually be needed.) Is it an interruption, or just an activity becoming doable? So we can tell the user when the next interruption is.
2. Given the current time (or a future time), what automated changes need to be made to the user's plan?
    * Assertion: after applying those changes, there should not be any automated changes needed.
3. What and when was the last automatic change that occurred?

Whenever the user's plan changes, on the backend:
1. Make any changes currently needed (question 2).
2. Schedule a backend timer based on the answer to question 1. At that time, do these two bullets again.
  * Make sure only one timer is scheduled for a given user.

Whenever the user's plan changes, in the main app:
1. Check the answer to question 3, and alert the user if the last automated change was within the past few minutes. Make sure to only alert the user once per automated change, though.

What to do when activity(ies) are urgent:
* Bump them to the top in _reverse_ chronological order. This is so that later urgent activities still notify the user even if they have an earlier urgent activity they haven't done yet.
* Somehow indicate that those activities have been moved, so we know they don't need to be moved again (e.g. if the user rearranges them).

## Implementation

Not yet implemented as described above, but will be implemented using Convex's scheduled mutations. (See this file's history for previous implementation notes.)

## What I didn't do

Make the current list a pure function of (plannedTasks, urgentTasks, currentTime). It sounds nice in theory, but falls apart when the user wants to postpone an urgent activity, especially when you introduce an "urgent soon" feature. It basically means the timeline needs to become part of the state model, at which point you're almost doing Functional Reactive Programming (which would be cool but I think is overkill).

## Future ideas

* Implement "doable after", "ends at", and even "spend at most X time on it"
* To let the user postpone an "urgent now" activity, just set a flag on a activity when auto-moving it, so we know not to auto-move it again.
* When user advances to the next activity, pull up an upcoming urgent activity
