# Saving with an optimistic update and list invalidation

Lesson branch for the EduTec course "Angular State Management".

## Goal

Rename lessons in a list loaded with `resource()`: show the new title at once, roll back only the failed lesson, mark lessons that are being saved, and reload the list from the server once all saves are finished.

## Requirements

- `LessonsStore.rename(id, title)` puts the trimmed title into `lessons` at once and sends `LessonsApi.rename(id, title)`; an empty title, the same title or an unknown id send nothing
- `savingIds` / `isSaving(id)` mark lessons whose save is in flight
- a failed save restores the previous title of that lesson only and writes the message to `saveError`; a new rename clears `saveError`
- after the last save in flight finishes, the list is reloaded once if at least one save succeeded; failures alone reload nothing
- `LessonsEditorComponent` shows `Saving…` next to a lesson being saved and `Could not save: <message>` above the list

## Files to edit

- `src/lessons-store.ts`
- `src/lessons-editor.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
