# Loading, error and data without stuck flags

Lesson branch for the EduTec course "Angular State Management".

## Goal

Replace three separate loading flags in an assignments store with one status, so loading never gets stuck, errors go away on retry, a refresh keeps the old list, and a second load during a load sends no request.

## Requirements

- `AssignmentsStore` exposes `status` (`idle`, `loading`, `success`, `error`), `items`, `error`, `isLoading`, `isRefreshing` and `isEmpty`
- `load()` clears the error at start, keeps the old items during a refresh and after a failed refresh, and never leaves `loading` behind
- `load()` during a running load returns the same promise and sends no second request
- `isEmpty` is true only after a successful empty answer
- `AssignmentsPageComponent` loads on creation and shows `Loading…`, `Refreshing…`, `Failed to load: <message>` with `Retry`, `No assignments yet`, and disables `Refresh` while loading

## Files to edit

- `src/assignments-store.ts`
- `src/assignments-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
