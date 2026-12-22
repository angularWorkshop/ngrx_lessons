# Request race: the screen shows the latest response

Lesson branch for the EduTec course "Angular State Management".

## Goal

Fix a signal-based search store so that a slow response to an old query never overwrites the results of a newer one, the old request is aborted, and the page shows loading and error states.

## Requirements

- `SearchStore.search(query)` sends the trimmed query to `ProductsApi.search(query, signal)`; an empty query sends nothing and clears the results
- a new search aborts the request in flight through its `AbortSignal`
- a response or an error of an old request changes nothing: no results, no error, no `loading = false`
- an aborted request is not shown as an error
- `SearchPageComponent` shows `Loading…` (`data-testid="loading"`) while the latest request runs and `Failed to load: <message>` (`data-testid="error"`) when it fails

## Files to edit

- `src/search-store.ts`
- `src/search-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
