# Move a store to signals without breaking its API

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move a course progress store from BehaviorSubject to a private signal, add read-only signals for new components, and keep the old Observable API working for code that nobody will rewrite.

## Requirements

- `ProgressStore` keeps its state in a signal and exposes read-only signals `state`, `completedIds`, `lastOpenedId`, `percent`; `complete`, `reopen` and `open` change them right away
- every change makes a new state object; completing a completed lesson or reopening an open one changes nothing
- the old API keeps working: `state$` gives the current state to a late subscriber, `completedIds$` and `percent$` skip repeats, `select(project)` works outside an injection context, `snapshot` returns the current state
- the old `ProgressAnalytics` and `LessonChecklistComponent` work without changes
- `ProgressBadgeComponent` reads the store signals and shows `N of 4 lessons · P%` and `Course complete` at 100%

## Files to edit

- `src/progress-store.ts`
- `src/progress-badge.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
