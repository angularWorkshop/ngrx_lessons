# Several collections in one store

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build a course editor store with two named entity collections, sections and lessons, where each update goes to its own collection and removing a section removes its lessons.

## Requirements

- `CourseEditorStore` has two named collections from `sectionConfig` and `lessonConfig`: `sectionIds`, `sectionEntityMap`, `sectionEntities` and `lessonIds`, `lessonEntityMap`, `lessonEntities`
- `load` fills both collections; new ids are counted inside each collection
- `renameLesson` and `moveLesson` change only the lesson collection; a missing section changes nothing
- `removeSection` removes the section and its lessons in one `patchState`, never a lesson that just has the same id
- `outline` groups lessons under sections; `CourseOutlineComponent` shows it with counts, totals and a `Remove section` button

## Files to edit

- `src/course-editor-store.ts`
- `src/course-outline.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
