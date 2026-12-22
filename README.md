# Composed selectors and memoization

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build the selectors of a course list from small field selectors so that the expensive filtering and the stats are recomputed only when their own inputs change, and show their results in a component.

## Requirements

- `selectFilteredCourses` is built with `createSelector` from the courses, the query and the level and uses the ready `filterCourses`
- `selectCourseCards` turns the filtered courses into cards with an `enrolled` flag; `selectCourseStats` uses `buildStats` over all courses and the enrolled ids
- a change that is not an input of a selector (the sidebar, the query for the stats, enrolling for the filter) calls no projection and keeps the previous result object
- `CourseListComponent` shows `<title> · <level>` rows (`data-testid="course"`), an `Enroll` button for courses without enrollment and the line `Enrolled in N of M courses, K lessons to go` (`data-testid="stats"`)

## Files to edit

- `src/courses.selectors.ts`
- `src/course-list.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
