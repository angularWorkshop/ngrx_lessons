# NGXS selectors read in a component as a signal

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build selectors for a "My courses" page that join two NGXS states, recompute only when their own inputs change, take a parameter, and are read in a component as signals.

## Requirements

- `CourseSelectors.courseCards` joins `CoursesState` and `ProgressState` into cards with `done`, `total` and a rounded `percent`, and is not recomputed when only the search or the checkbox changes
- `CourseSelectors.visibleCards` filters by the trimmed, case-insensitive query and by `hideCompleted`, sorts by title and never reorders `courseCards`
- `CourseSelectors.totalPercent` counts lessons over all courses and is 0 when there are none
- `CourseSelectors.courseById(id)` returns a selector of one card or `null`
- `MyCoursesComponent` reads the selectors as signals and dispatches `SetQuery`, `ToggleHideCompleted` and `CompleteLesson`

## Files to edit

- `src/course.selectors.ts`
- `src/my-courses.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
