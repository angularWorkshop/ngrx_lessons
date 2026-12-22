# Find and fix: extra recomputations and re-renders

Lesson branch for the EduTec course "Angular State Management".

## Goal

Find and fix the bugs in a SignalStore and a list component that make the course lesson list recompute and re-render more than it needs to.

## Requirements

- `visible` is derived state: it is up to date right after `setQuery`, `setFilter` and `toggle`, without waiting for effects
- `toggle(id)` replaces only the toggled lesson object; the other lessons keep their references
- a repeated `load()` keeps the objects of lessons that did not change
- `progress` does not notify its readers when `done` and `total` stay the same
- the list keeps the `<li>` element of a lesson when the lesson object is replaced

## Files to edit

- `src/lessons-store.ts`
- `src/lesson-list.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
