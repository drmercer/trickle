# Development Plan: 24-Hour Activity History Log Page

## Objective
Implement a history log page that displays user activity over the past 24 hours, focusing on two event types:
- **Completed a task**
- **Added a task**

## 1. Data Model & Backend
- [x] **Review/Extend History Schema**
  - The history schema supports both event types with timestamps and relevant metadata (task ID, etc).
  - ~~Add/verify event type field (e.g., `type: 'task_completed' | 'task_added'`).~~ The type field in the database is a raw string for now, for simplicity.
- [x] **Backend Query**
  - Query exists to fetch all recent events for the current user from the past 24 hours, sorted by timestamp.
  - **TODO:** Filter to only include the two event types ("Completed a task" and "Added a task").

## 2. API Layer
- [x] **API Endpoint**
  - API endpoint exists and returns event data for rendering (type, timestamp, task info).

## 3. Frontend Implementation
- [x] **Page Structure**
  - Page/component for the activity log exists (`src/pages/app/history.astro`, `HistoryPage.tsx`).
  - **TODO:** Add navigation to the new page from the main app UI (if not already present).
- [x] **Fetching Data**
  - Data is fetched on page load using hooks/API calls.
- [ ] **Write to the history log**
  - When a task is added or completed, ensure an appropriate event is logged in the history.
- [ ] **Display Events**
  - **TODO:** Improve event display:
    - Show user-friendly event type ("Completed a task" or "Added a task").
    - Show task title (and optionally a link to the task).
    - Format timestamp as relative time (e.g., "2 hours ago").
- [x] **Empty State**
  - Empty state message is shown if there are no events in the past 24 hours.

## 4. Styling & UX
- [ ] **Consistent UI**
  - Match the app’s existing design system (colors, typography, spacing).
- [ ] **Accessibility**
  - Ensure the page is accessible (semantic HTML, ARIA labels as needed).

## 5. Testing
- [ ] **Unit/Integration Tests**
  - Test backend query logic for correct filtering and sorting.
  - Test frontend rendering for various event scenarios (multiple events, no events).

## 6. Documentation
- [ ] **Update README**
  - Add a section describing the new history log page and its features.

---

### Optional Future Enhancements
- Support more event types (e.g., edited task, deleted task).
- Add filtering or search within the history log.
- Infinite scroll or pagination for longer histories.
- Visual indicators for event types.
