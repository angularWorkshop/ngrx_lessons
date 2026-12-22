# Reducer and selector tests

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write checks for a working NgRx feature that books webinar seats: the reducer as a plain function, immutability, and the selectors with their projectors. Your checks run on the real feature and on broken copies of it, and must catch every broken copy.

## Requirements

- the checks live in `tests/student/webinars.cases.ts` as `{ name, run }` objects; `run` gets `{ reducer, selectVisibleWebinars, selectBookedCount }` from `makeContext`
- there are at least 6 checks, and every one of them passes on the real `webinarsFeature`
- the checks catch each broken copy in `tests/unit/mutants/`: booking without seats, booking the same webinar twice, changing the received state, an extra seat on canceling a webinar that is not booked, booked webinars in the "available" filter
- the feature in `src/webinars.feature.ts` stays unchanged

## Files to edit

- `tests/student/webinars.cases.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
