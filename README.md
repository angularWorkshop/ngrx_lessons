# Filters in the address bar

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move the catalog filters from a signal into the URL query params: read `q`, `level` and `free` from the address, change them through router navigation, keep the URL clean and keep foreign params.

## Requirements

- `CatalogFilters.filters` is computed from the query params: `q` trimmed, `level` is `beginner` or `advanced` or else `all`, `free` is `true` only for `free=true`
- `setSearch`, `setLevel`, `setFree`, `reset` navigate with merged query params; default values are removed from the URL
- query params that are not filters (for example `ref`) stay in the URL
- a navigation to another URL replaces the filters: there is no second copy of the state
- `CatalogPageComponent` shows the current filters in its controls, a `Reset filters` button (`data-testid="reset"`), `<n> courses` and `No courses match`

## Files to edit

- `src/catalog-filters.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
