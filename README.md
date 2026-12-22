# Find and fix: mutations inside a signal

Lesson branch for the EduTec course "Angular State Management".

## Goal

Find and fix the places where a course section editor changes arrays and objects in place, so that the page, the computed values and Undo always see correct data.

## Requirements

- every change in `SectionEditorService` (`add`, `rename`, `togglePublished`, `moveUp`, `remove`) puts a new array into the signal and never changes old arrays or lesson objects
- `publishedCount` and `byTitle` follow every change, and reading `byTitle` does not reorder `lessons`
- `undo()` returns exactly the state before the last change, step by step; `canUndo` is `false` when there is nothing to undo
- `SectionEditorComponent` sends a new title through `SectionEditorService.rename`, so it can be undone
- the page shows `N of M published`, `Publish` / `Unpublish`, `Up` and a disabled `Undo` when there is nothing to undo

## Files to edit

- `src/section-editor.service.ts`
- `src/section-editor.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
