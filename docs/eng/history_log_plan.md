# Development Plan: 24-Hour Activity History Log Page

## Objective
Implement a history log page that displays user activity over the past 24 hours, focusing on two event types:
- **Completed a task**
- **Added a task**

## 1. Data Model & Backend
- [x] **Review/Extend History Schema**
  - The history schema supports both event types with timestamps and relevant metadata (task ID, etc).
  - ~~Add/verify event type field (e.g., `type: 'task_completed' | 'task_added'`).~~ The type field in the database is a raw string for now, for simplicity.
  - **Files:**
    - `convex/schema.ts`
    - `convex/history/historyschema.ts`
- [x] **Backend Query**
  - Query exists to fetch all recent events for the current user from the past 24 hours, sorted by timestamp.
  - **TODO:** Filter to only include the two event types ("Completed a task" and "Added a task").
  - **Files:**
    - `convex/history/queries.ts`

## 2. API Layer
- [x] **API Endpoint**
  - API endpoint exists and returns event data for rendering (type, timestamp, task info).
  - **Files:**
    - `convex/_generated/api`
    - `convex/history/queries.ts`

## 3. Frontend Implementation
- [x] **Page Structure**
  - Page/component for the activity log exists (`src/pages/app/history.astro`, `HistoryPage.tsx`).
  - **TODO:** Add navigation to the new page from the main app UI (if not already present).
  - **Files:**
    - `src/pages/app/history.astro`
    - `src/components/pages/HistoryPage.tsx`
    - `src/components/AppBar.tsx` (for navigation)
- [x] **Fetching Data**
  - Data is fetched on page load using hooks/API calls.
  - **Files:**
    - `src/components/pages/HistoryPage.tsx`
- [x] **Write to the history log**
  - When a task is added or completed, ensure an appropriate event is logged in the history.
  - **Files:**
    - `convex/task/add.ts`
    - `convex/task/update.ts`
    - `convex/history/queries.ts`
- [x] **Display Events**
  - **TODO:** Improve event display:
    - Show user-friendly event type ("Completed: {task text}" or "Added: {task text}").
    - Make each task a `t-card`.
    - Show task title.
    - Format timestamp using `stringifyUserDateTime` from `src/utils/userdate.ts`.
  - **Files:**
    - `src/components/pages/HistoryPage.tsx`
- [x] **Empty State**
  - Empty state message is shown if there are no events in the past 24 hours.
  - **Files:**
    - `src/components/pages/HistoryPage.tsx`

## 4. Styling & UX
- [x] **Consistent UI**
  - Match the app’s existing design system (colors, typography, spacing).
  - **Files:**
    - `src/components/pages/HistoryPage.tsx`
    - `src/deps/techstyle/README.md` (for reference)
- [x] **Accessibility**
  - Ensure the page is accessible (semantic HTML, ARIA labels as needed).
  - **Files:**
    - `src/components/pages/HistoryPage.tsx`

## 5. Testing
- skip because I don't have a test framework set up yet

## 6. Documentation
- [ ] **Update README**
  - Add a section describing the new history log page and its features.
  - **Files:**
    - `README.md`

---

### Optional Future Enhancements
- Unit tests.
- Support more event types (e.g., edited task, deleted task).
- Add filtering or search within the history log.
- Infinite scroll or pagination for longer histories.
- Visual indicators for event types.
