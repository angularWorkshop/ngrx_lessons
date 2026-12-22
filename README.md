# Shared state of two components in a service

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move the current lesson and the completed lessons out of two sibling components into one root service, so the lesson sidebar and the lesson view always show the same thing.

## Requirements

- `CourseProgressService` (`providedIn: 'root'`) holds `currentId` and `completedIds` and exposes `currentLesson`, `completedCount`, `isLast`, `isCompleted(id)`, `select(id)`, `toggleComplete(id)` and `next()`
- a click on a lesson in `LessonSidebarComponent` opens it in `LessonViewComponent`; `Mark as complete` and `Next lesson` in the view update the sidebar
- the sidebar marks completed lessons with `✓`, highlights the current one with `aria-current="true"` and shows `N of 5 completed`
- both components use the same service instance, and the state survives when a component is destroyed and created again
- `next()` stops on the last lesson, where `Next lesson` is disabled; `select` ignores an unknown id

## Files to edit

- `src/course-progress.service.ts`
- `src/lesson-sidebar.component.ts`
- `src/lesson-view.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
