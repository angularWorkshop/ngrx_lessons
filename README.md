# Optimistic delete with rollback

Lesson branch for the EduTec course "Angular State Management".

## Goal

Make deleting lesson materials optimistic: the material leaves the list at once, a failed delete puts back only that material in its place, several deletes run in parallel, and a reload during a delete does not bring the material back.

## Requirements

- `[Materials Page] Delete Clicked` removes the material through the adapter at once and adds its id to `deletingIds`
- `deleteMaterial` sends `MaterialsApi.delete(id)` for every click, without waiting for or canceling earlier deletes, and keeps working after an error
- `[Materials API] Material Delete Failed` carries the material; the reducer puts it back in its place by title and sets `error` to `Could not delete "<title>": <message>`
- `[Materials API] Materials Loaded` leaves out materials whose ids are in `deletingIds`
- a new `Delete Clicked` clears `error`

## Files to edit

- `src/materials.feature.ts`
- `src/materials.effects.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
