/**
 * Отзыв о курсе в админке учебной платформы. Новый отзыв ждёт решения модератора.
 *
 * Этот файл менять не нужно.
 */
export interface Review {
  id: number;
  author: string;
  text: string;
  status: 'pending' | 'approved' | 'rejected';
}

/** Решение модератора по отзыву. */
export type Decision = 'approved' | 'rejected';

export interface ReviewsState {
  /** курс, выбранный на странице модерации */
  courseId: number | null;
  /** курс, отзывы которого уже лежат в reviews */
  loadedCourseId: number | null;
  reviews: Review[];
  loading: boolean;
  /** id отзывов, решение по которым ещё не дошло до сервера */
  moderatingIds: number[];
  error: string | null;
}

export const initialReviewsState: ReviewsState = {
  courseId: null,
  loadedCourseId: null,
  reviews: [],
  loading: false,
  moderatingIds: [],
  error: null,
};
