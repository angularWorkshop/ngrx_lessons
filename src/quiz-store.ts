import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { initialQuizState } from './quiz';

/**
 * Стор редактора теста.
 *
 * TODO: методы меняют вопросы и настройки на месте и потом отдают в patchState тот же массив или объект.
 * В сторе вроде бы всё поменялось, а редактор не перерисовывается и счётчик вопросов без верного ответа стоит.
 * Переведи методы на функции из src/quiz-updates.ts. Правила — в задании к уроку.
 */
export const QuizStore = signalStore(
  { providedIn: 'root' },
  withState(initialQuizState),
  withComputed(({ questions }) => ({
    invalidCount: () => questions().filter((q) => q.answers.filter((a) => a.correct).length !== 1).length,
  })),
  withMethods((store) => ({
    rename(title: string): void {
      patchState(store, { title });
    },
    addQuestion(text: string): void {
      const questions = store.questions();
      const id = Math.max(0, ...questions.map((q) => q.id)) + 1;
      questions.push({ id, text, answers: [] });
      patchState(store, { questions });
    },
    addAnswer(questionId: number, text: string): void {
      const questions = store.questions();
      const question = questions.find((q) => q.id === questionId);
      if (!question) return;
      const id = Math.max(0, ...question.answers.map((a) => a.id)) + 1;
      question.answers.push({ id, text, correct: false });
      patchState(store, { questions });
    },
    markCorrect(questionId: number, answerId: number): void {
      const questions = store.questions();
      const question = questions.find((q) => q.id === questionId);
      if (!question) return;
      for (const answer of question.answers) answer.correct = answer.id === answerId;
      patchState(store, { questions });
    },
    removeAnswer(questionId: number, answerId: number): void {
      const questions = store.questions();
      const question = questions.find((q) => q.id === questionId);
      if (!question) return;
      question.answers = question.answers.filter((a) => a.id !== answerId);
      patchState(store, { questions });
    },
    setTimeLimit(minutes: number | null): void {
      const settings = store.settings();
      settings.timeLimit = minutes;
      patchState(store, { settings });
    },
    toggleShuffle(): void {
      const settings = store.settings();
      settings.shuffle = !settings.shuffle;
      patchState(store, { settings });
    },
  })),
);
