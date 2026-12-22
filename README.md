# Effect tests with provideMockActions and MockStore

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write checks for two working NgRx effects of review moderation: loading the reviews of the course taken from the store, and sending moderation decisions one at a time. Your checks feed actions through provideMockActions, set the store state through MockStore, and must catch every broken copy of the effects.

## Requirements

- the checks live in `tests/student/reviews.cases.ts` as `{ name, run }` objects; `run` gets a fresh `{ actions$, store, api, loadReviews$, moderateReview$ }` built by `makeContext`
- there are at least 6 checks, and every one of them passes on the real effects
- the checks catch each broken copy in `tests/unit/mutants/`: the course read from the store only once, a request for reviews that are already loaded, no loading after one error, moderation requests sent in parallel, Reject sent as approval
- the effects in `src/reviews.effects.ts` stay unchanged

## Files to edit

- `tests/student/reviews.cases.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
