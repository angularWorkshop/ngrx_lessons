# Debounced draft autosave

Lesson branch for the EduTec course "Angular State Management".

## Goal

Save a homework answer one second after the last keystroke, keep at most one save in flight, show the save status and save the last edits when the editor closes.

## Requirements

- an edit is saved `AUTOSAVE_DELAY_MS` (1000 ms) after the last keystroke; every keystroke within the delay restarts it; a text equal to the saved one is not sent
- only one save runs at a time; edits made during a save are sent by one more save with the latest text after it finishes
- `status` is `pending`, `saving`, `error` or `saved`; an error keeps the draft, and the next edit is saved again after the delay
- `saveNow()` saves at once and cancels the waiting timer; destroying the editor with unsaved changes saves them at once
- the status line shows `Unsaved changes…`, `Saving…`, `Could not save: <error>` or `All changes saved`

## Files to edit

- `src/answer-draft.ts`
- `src/answer-editor.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
