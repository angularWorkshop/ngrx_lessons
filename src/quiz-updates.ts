import type { PartialStateUpdater } from '@ngrx/signals';

import type { QuizState } from './quiz';

type QuizUpdater = PartialStateUpdater<QuizState>;

/*
 * Функции-обновления для patchState: каждая получает текущее состояние и возвращает только изменённые поля.
 *
 * TODO: напиши их без мутаций. Входное состояние не меняется, изменённые объекты и массивы копируются,
 * всё, что не менялось, остаётся той же ссылкой. Если вопроса или ответа нет, верни {}.
 * Правила — в задании к уроку.
 */

export function renameQuiz(title: string): QuizUpdater {
  return () => ({});
}

export function addQuestion(text: string): QuizUpdater {
  return () => ({});
}

export function addAnswer(questionId: number, text: string): QuizUpdater {
  return () => ({});
}

export function markCorrect(questionId: number, answerId: number): QuizUpdater {
  return () => ({});
}

export function removeAnswer(questionId: number, answerId: number): QuizUpdater {
  return () => ({});
}

export function setTimeLimit(minutes: number | null): QuizUpdater {
  return () => ({});
}

export function toggleShuffle(): QuizUpdater {
  return () => ({});
}
