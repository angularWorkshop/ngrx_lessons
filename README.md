# Optimistic update with rollback

Lesson branch for the EduTec course "Angular State Management".

## Goal

Make likes and deletes in a lesson discussion optimistic: show the change at once, and on a server error roll back only that change, keep other changes made meanwhile, and tell the user.

## Requirements

- `like(id)` toggles the like and the counter at once and sends `CommentsApi.setLike(id, liked)`; on failure it reverses only this like and sets `Could not save the like`
- `remove(id)` removes the comment at once and sends `CommentsApi.remove(id)`; on failure it puts the comment back in id order and sets `Could not delete the comment`
- a rollback never undoes other changes that happened while the request was in flight
- while a comment's request is in flight, `isPending(id)` is true and new actions on that comment are ignored; the next action clears the error
- `ThreadComponent` shows the error, marks the like with `aria-pressed` and disables the comment's buttons while it is pending

## Files to edit

- `src/comments-store.ts`
- `src/thread.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
