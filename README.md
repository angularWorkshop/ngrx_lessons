# A custom request status feature

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write a reusable withRequestStatus feature with signalStoreFeature, use it in a course list store whose load is an rxMethod with exhaustMap, and show the status on the page.

## Requirements

- `withRequestStatus()` adds `requestStatus: 'idle' | 'pending' | 'fulfilled' | { error }` to the state and computed `isPending`, `isFulfilled`, `error`
- `setPending()`, `setFulfilled()`, `setError(error)` return parts of the state for `patchState`; `setError` keeps `error.message`
- `CoursesStore.load` is an `rxMethod<void>`: a call while a request runs is ignored, an error keeps the loaded courses and does not stop later calls
- `ReviewsStore` uses the same feature without changes
- `CoursesPageComponent` shows `Loading courses…`, `Failed to load courses: <message>` with `Retry`, and `No courses yet` after an empty response

## Files to edit

- `src/request-status.feature.ts`
- `src/courses-store.ts`
- `src/courses-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
