# Store tests with a fake API

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write checks for a working SignalStore of homework submissions: its loading and error states, the race between answers for different groups, and its computed signals. Your checks run on the real store and on broken copies of it, and must catch every broken copy.

## Requirements

- the checks live in `tests/student/homework-store.cases.ts` as `{ name, run }` objects; `run` gets a fresh `{ store, api }` built by `makeContext` with `FakeHomeworkApi` instead of `HomeworkApi`
- there are at least 6 checks, and every one of them passes on the real `HomeworkStore`
- the checks catch each broken store in `tests/unit/mutants/`: a late answer for the previous group, loading stuck after an error, old submissions kept while a new group loads, no loading after one error, unchecked work counted as zero
- the store in `src/homework-store.ts` stays unchanged

## Files to edit

- `tests/student/homework-store.cases.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
