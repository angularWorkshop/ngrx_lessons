# Stores, URL, cache and optimistic updates

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build the state of a task board: a SignalStore with a per-board cache and optimistic moves with rollback, and a page that takes the board from the route and the filters from the URL.

## Requirements

- `BoardStore.open(boardId)` loads a board once and keeps it in a per-board cache; `refresh()` loads the current board again
- a late answer of a board the user already left goes to that board's cache and does not change the screen
- `move(taskId, status)` changes the status at once and rolls back only that task if the server fails
- `BoardPageComponent` gets `boardId` from the path and `q`, `assignee` from the query string, and writes the filters back to the URL
- switching boards in the URL opens the new board without recreating the page

## Files to edit

- `src/board-store.ts`
- `src/board-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
