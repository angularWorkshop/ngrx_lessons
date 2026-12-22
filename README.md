# Guarding against leaving a page with unsaved changes

Lesson branch for the EduTec course "Angular State Management".

## Goal

Track a lesson draft against the saved text, ask before leaving the editor with unsaved changes through a `CanDeactivate` guard, and warn before the browser tab closes.

## Requirements

- `LessonDraft.dirty` is `true` exactly while the draft differs from the saved text; editing back to the saved text makes it `false`
- `save()` sends the draft once, `saving` is `true` until the answer, the sent text becomes the saved one; edits made during the save stay unsaved; an error keeps the draft and goes to `saveError`
- `unsavedChangesGuard` lets the user leave without a question when nothing changed, otherwise asks `ConfirmService.ask(LEAVE_MESSAGE)` and follows the answer
- `LessonEditorComponent` implements `hasUnsavedChanges()`, cancels `beforeunload` only with unsaved changes, shows `Unsaved changes` and disables Save and Discard while there is nothing to save

## Files to edit

- `src/lesson-draft.ts`
- `src/unsaved-changes.guard.ts`
- `src/lesson-editor.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
