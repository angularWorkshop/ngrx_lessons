# Params changed: the old request is cancelled

Lesson branch for the EduTec course "Angular State Management".

## Goal

Load a paged, searchable list of students with `httpResource` so that every change of the query or the page cancels the request in flight, no request is sent twice, and the page shows a hint, loading, an error and a stable pager.

## Requirements

- `StudentsStore` sends `GET /api/students` with `q` (trimmed), `page` and `size=10`; a query shorter than 2 characters sends nothing
- a change of the query or the page while a request runs cancels that request
- `setQuery` resets the page to 1 in the same request; a trailing space does not resend the request
- `nextPage` / `prevPage` stay within 1..`pageCount`; `pageCount` keeps its value while the next page loads
- `failed` is `true` after a server error, and `students` is `[]` without throwing
- `StudentsPageComponent` shows `Type at least 2 characters`, `Loading…`, `Failed to load students`, the list as `<name> (<group>)` and `Page <n> of <total>` with `Prev` and `Next` disabled at the edges

## Files to edit

- `src/students-store.ts`
- `src/students-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
