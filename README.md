# Tests of the board's key scenarios

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write checks for the working task board store: its per-board cache, late answers of a board the user left, load errors, and optimistic moves with rollback. Your checks run on the real store and on broken copies of it, and must catch every broken copy.

## Requirements

- the checks live in `tests/student/board-store.cases.ts` as `{ name, run }` objects; `run` gets a fresh `{ store, api }` built by `makeContext` with `FakeTasksApi` instead of `TasksApi`
- there are at least 8 checks, and every one of them passes on the real `BoardStore`
- the checks catch each broken store in `tests/unit/mutants/`: a board loaded again although it is in the cache, a late answer of a left board shown on screen, a load error of a left board shown, a card that moves only after the server answers, a failed move that rolls back the whole board
- the store in `src/board-store.ts` stays unchanged

## Files to edit

- `tests/student/board-store.cases.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
