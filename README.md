# withComponentInputBinding instead of subscribing to ActivatedRoute

Lesson branch for the EduTec course "Angular State Management".

## Goal

Turn on route-to-input binding and let a lesson page get `courseId`, `lessonId` and `tab` as inputs instead of reading an `ActivatedRoute` snapshot, so that a reused page follows every navigation and works without route params in tests.

## Requirements

- `appRouter` provides the routes with `withComponentInputBinding()`
- `LessonPageComponent` has inputs `courseId` and `lessonId` (converted to numbers) and `tab`; it does not inject `ActivatedRoute`
- every change of `courseId` or `lessonId` loads the lesson again and aborts the previous request; an id that is not a number sends nothing and shows `Lesson not found`
- `tab=notes` shows the notes; any other value or no `tab` shows the content, including when `tab` disappears from the URL
- the `Next lesson` link points to the next lesson id and keeps the query params

## Files to edit

- `src/app.routes.ts`
- `src/lesson-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
