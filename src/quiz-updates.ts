import type { PartialStateUpdater } from '@ngrx/signals';

import type { Question, QuizState } from './quiz';

type QuizUpdater = PartialStateUpdater<QuizState>;

const nextId = (items: { id: number }[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

function updateQuestion(state: QuizState, questionId: number, change: (question: Question) => Question | null): Partial<QuizState> {
  const question = state.questions.find((q) => q.id === questionId);
  if (!question) return {};
  const next = change(question);
  if (!next) return {};
  return { questions: state.questions.map((q) => (q.id === questionId ? next : q)) };
}

export function renameQuiz(title: string): QuizUpdater {
  return () => ({ title });
}

export function addQuestion(text: string): QuizUpdater {
  return (state) => ({ questions: [...state.questions, { id: nextId(state.questions), text, answers: [] }] });
}

export function addAnswer(questionId: number, text: string): QuizUpdater {
  return (state) =>
    updateQuestion(state, questionId, (question) => ({
      ...question,
      answers: [...question.answers, { id: nextId(question.answers), text, correct: false }],
    }));
}

export function markCorrect(questionId: number, answerId: number): QuizUpdater {
  return (state) =>
    updateQuestion(state, questionId, (question) =>
      question.answers.some((a) => a.id === answerId)
        ? { ...question, answers: question.answers.map((a) => ({ ...a, correct: a.id === answerId })) }
        : null,
    );
}

export function removeAnswer(questionId: number, answerId: number): QuizUpdater {
  return (state) =>
    updateQuestion(state, questionId, (question) =>
      question.answers.some((a) => a.id === answerId)
        ? { ...question, answers: question.answers.filter((a) => a.id !== answerId) }
        : null,
    );
}

export function setTimeLimit(minutes: number | null): QuizUpdater {
  return (state) => ({ settings: { ...state.settings, timeLimit: minutes } });
}

export function toggleShuffle(): QuizUpdater {
  return (state) => ({ settings: { ...state.settings, shuffle: !state.settings.shuffle } });
}
