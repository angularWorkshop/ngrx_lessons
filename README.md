# cancelUncompleted and action order

Lesson branch for the EduTec course "Angular State Management".

## Goal

Make a gradebook keep only the latest group selection: a new `SelectGroup` cancels the request in flight with `cancelUncompleted`, and a late response after `ClearGroup` changes nothing.

## Requirements

- `SelectGroup` sets the group, status `loading` and an empty list, then `loaded` with the students or `error` with the message
- a new `SelectGroup` cancels the request in flight; the dispatch of a canceled `SelectGroup` completes without emitting
- `ClearGroup` resets the gradebook to `{ groupId: null, students: [], status: 'idle', error: null }`; a late response or error of the group in flight changes nothing
- `GradebookPageComponent` dispatches `SelectGroup` from the group buttons and `ClearGroup` from `Clear`

## Files to edit

- `src/gradebook.state.ts`
- `src/gradebook-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
