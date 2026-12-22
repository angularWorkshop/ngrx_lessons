# A BehaviorSubject store with field selection

Lesson branch for the EduTec course "Angular State Management".

## Goal

Rebuild a course catalog store around a private BehaviorSubject: read-only streams outside, immutable updates, and selectors that emit only when their part of the state changes.

## Requirements

- the state lives in a private `BehaviorSubject`; `state$` and every selector are read-only and give a new subscriber the current value at once
- `select(project)` emits only when the selected value changes; `query$`, `level$`, `favoriteIds$`, `favoritesCount$` are built with it
- `visible$` filters courses by level and by the trimmed, case-insensitive query and does not emit when only favorites change
- `setQuery`, `setLevel`, `toggleFavorite` create a new state object and never change the old one; `snapshot` returns the current state
- `CatalogPageComponent` shows a search box, a level select, `Favorites: N`, a ★/☆ button per course and `No courses found`

## Files to edit

- `src/catalog-store.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
