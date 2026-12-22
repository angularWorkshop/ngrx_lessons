export interface Lesson {
  id: number;
  title: string;
}

export type QuizStatus = 'idle' | 'submitting' | 'submitted' | 'error';

/**
 * Состояние фичи «обучение»: результаты поиска уроков, сохранённый прогресс, отправка теста.
 *
 * Этот файл менять не нужно.
 */
export interface LearningState {
  results: Lesson[];
  savedIds: number[];
  quizStatus: QuizStatus;
  score: number | null;
  error: string | null;
}

export const initialLearningState: LearningState = {
  results: [],
  savedIds: [],
  quizStatus: 'idle',
  score: null,
  error: null,
};

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
