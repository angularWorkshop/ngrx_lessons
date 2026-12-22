# An edit form and a store without update loops

Lesson branch for the EduTec course "Angular State Management".

## Goal

Keep a reactive course settings form and a signal store in sync in both directions: typing goes to the store once per change, load, reset and save come back to the form, and neither side triggers the other in a loop.

## Requirements

- `CourseSettingsStore` keeps `draft` and `saved`; `dirty` compares them by value; `update` with the same values changes nothing
- `save` sends the draft once at a time; the server answer becomes `saved`, and becomes `draft` only if nothing was typed during the save
- the form writes to the store once per user change and never writes back what came from the store
- load, reset and save show up in the form inputs; what the user is typing is never overwritten while they type
- `Save` and `Reset` are disabled without changes, `Unsaved changes` is shown while the draft differs from the saved settings

## Files to edit

- `src/course-settings-store.ts`
- `src/course-settings-form.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
