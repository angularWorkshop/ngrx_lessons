# Bridging Observables and signals without double requests

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build the course → lessons request once in the store with toObservable, switchMap and toSignal, so two components on one page share one request, an old answer never overwrites a new course, and an error does not kill the stream.

## Requirements

- `CourseStore` exposes read-only signals `courseId`, `lessons` (empty array before the first answer), `loading`, `error` and the method `selectCourse(courseId)`
- the store sends one `LessonsApi.lessons(courseId)` request per course change, however many components read it; selecting the same course sends nothing
- a new course cancels the request in flight
- a failed request sets `error` and an empty list, and the next course still loads; a new request clears `error`
- `LessonListComponent` and `LessonCountComponent` only read the store; the count shows `1 lesson` or `N lessons`

## Files to edit

- `src/course-store.ts`
- `src/lesson-list.component.ts`
- `src/lesson-count.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
