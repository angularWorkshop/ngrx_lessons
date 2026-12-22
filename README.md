# Store tests: states, errors, races

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write checks for a working grades store: its loading states, its errors and retry, and the race between answers for different students. Your checks run on the real store and on broken copies of it, and must catch every broken copy.

## Requirements

- the checks live in `tests/student/grades-store.cases.ts` as `{ name, run }` objects; `run` gets a fresh `{ store, api }` built by `makeContext` with `FakeGradesApi` instead of `GradesApi`
- there are at least 6 checks, and every one of them passes on the real `GradesStore`
- the checks catch each broken store in `tests/unit/mutants/`: grades of an old request shown, an error of an old request shown, previous grades kept while a new student loads, the error kept during retry, a request sent on retry without an error
- the store in `src/grades-store.ts` stays unchanged

## Files to edit

- `tests/student/grades-store.cases.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
