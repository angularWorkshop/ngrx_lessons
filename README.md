# Load on store creation, clean up on destroy

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move the lifecycle of a lesson page store from the component into the store with withProps and withHooks: join, load and poll on creation, leave and stop polling on destroy.

## Requirements

- `LessonViewersStore` keeps `LessonApi` and the `LESSON_ID` value in private props created with `withProps`
- on creation (`withHooks` → `onInit`) the store calls `join(id)` and `getLesson(id)` once and asks `countViewers(id)` every 10 s (`VIEWERS_POLL_MS`)
- on destroy (`onDestroy`) it calls `leave(id)` once and polling stops
- `LessonPageComponent` provides its own store and only shows `Loading lesson…`, the title, the error and `<n> watching now`

## Files to edit

- `src/lesson-viewers-store.ts`
- `src/lesson-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
