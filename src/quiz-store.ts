import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { initialQuizState } from './quiz';
import { addAnswer, addQuestion, markCorrect, removeAnswer, renameQuiz, setTimeLimit, toggleShuffle } from './quiz-updates';

export const QuizStore = signalStore(
  { providedIn: 'root' },
  withState(initialQuizState),
  withComputed(({ questions }) => ({
    invalidCount: () => questions().filter((q) => q.answers.filter((a) => a.correct).length !== 1).length,
  })),
  withMethods((store) => ({
    rename(title: string): void {
      patchState(store, renameQuiz(title));
    },
    addQuestion(text: string): void {
      patchState(store, addQuestion(text));
    },
    addAnswer(questionId: number, text: string): void {
      patchState(store, addAnswer(questionId, text));
    },
    markCorrect(questionId: number, answerId: number): void {
      patchState(store, markCorrect(questionId, answerId));
    },
    removeAnswer(questionId: number, answerId: number): void {
      patchState(store, removeAnswer(questionId, answerId));
    },
    setTimeLimit(minutes: number | null): void {
      patchState(store, setTimeLimit(minutes));
    },
    toggleShuffle(): void {
      patchState(store, toggleShuffle());
    },
  })),
);
