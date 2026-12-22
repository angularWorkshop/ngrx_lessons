# Parameterized selectors without memory leaks

Lesson branch for the EduTec course "Angular State Management".

## Goal

Turn a per-course progress selector into a selector factory whose result is recomputed only when that course or its completed lessons change, and make a component create one selector per course and release it when the course changes or the component is destroyed.

## Requirements

- `selectCourseProgress(courseId)` returns a new memoized selector on every call and keeps nothing in the module
- the selector calls `calcProgress` only when the course or its completed lessons change; a theme change or a lesson in another course keeps the previous result object, also for a course with no completed lessons
- `CourseProgressComponent` creates one selector per `courseId`, not one per action or change detection
- when `courseId` changes the old selector is released with `release()`; a destroyed component releases its selector
- the component shows `<title>: <done> of <total> lessons (<percent>%)` or `Course not found` (`data-testid="progress"`)

## Files to edit

- `src/progress.selectors.ts`
- `src/course-progress.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
