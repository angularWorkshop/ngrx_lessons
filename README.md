# Loading, error and reload with resource

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build a dashboard store on top of Angular's `resource()` that loads the student's courses once, exposes loading, refreshing and error states without throwing, and supports reload and retry; render those states on the page.

## Requirements

- `MyCoursesStore` sends one request to `CoursesApi.myCourses(signal)` when it is created and none when its signals are read
- `courses` is the loaded list or `[]`, and never throws, even after an error; `completedCount` counts courses with `progress` 100
- `loading` is `true` while a request runs and there is no list yet; `refreshing` is `true` while a request runs and the previous list stays on screen
- `error` is the error message only while the resource is in the error state; a retry hides it at once
- `reload()` during a running request sends nothing new
- `MyCoursesPageComponent` shows `Loading…`, `Refreshing…`, `Failed to load: <message>` with a `Retry` button, `No courses yet`, the list as `<title> — <progress>%` and `Completed: <n>`; `Refresh` is disabled while a request runs

## Files to edit

- `src/my-courses-store.ts`
- `src/my-courses-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
