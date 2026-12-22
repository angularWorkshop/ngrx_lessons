# switchMap, concatMap, exhaustMap: picking one per scenario

Lesson branch for the EduTec course "Angular State Management".

## Goal

Three effects of a learning platform all use mergeMap. Pick the flattening operator each scenario needs: the latest search wins, every progress save goes out in order, repeated quiz submits are ignored while one is in flight.

## Requirements

- `searchLessons`: a new `[Lessons Search] Query Changed` unsubscribes from the previous search; only the latest answer becomes `[Learning API] Search Succeeded`
- `saveProgress`: each `[Lesson Player] Lesson Completed` is saved, one request at a time, in the order of the actions; a failed save becomes `Progress Save Failed` and the queue goes on
- `submitQuiz`: `[Quiz Page] Submit Clicked` while a submit is in flight sends nothing, now or later; after an answer or an error the next click sends again
- every effect turns an API error into its failure action with `error.message` and keeps working

## Files to edit

- `src/search.effects.ts`
- `src/progress.effects.ts`
- `src/quiz.effects.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
