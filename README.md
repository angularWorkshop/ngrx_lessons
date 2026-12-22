# patchState and immutability

Lesson branch for the EduTec course "Angular State Management".

## Goal

Rewrite the methods of a quiz editor store that mutate nested state in place, using pure updater functions for patchState, so the OnPush editor and the computed counter update.

## Requirements

- `src/quiz-updates.ts` exports `renameQuiz`, `addQuestion`, `addAnswer`, `markCorrect`, `removeAnswer`, `setTimeLimit`, `toggleShuffle`: each returns a `PartialStateUpdater<QuizState>`
- an updater never mutates its input; changed objects and arrays are copied, unchanged ones keep their references
- an unknown question or answer id returns `{}`
- `QuizStore` methods apply these updaters with `patchState`; `invalidCount` and the OnPush `QuizEditorComponent` update after every change
- `initialQuizState` stays untouched

## Files to edit

- `src/quiz-updates.ts`
- `src/quiz-store.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
