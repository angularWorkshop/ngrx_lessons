import { createFeature, createReducer, on } from '@ngrx/store';

import { ReviewsApiActions, ReviewsPageActions } from './reviews.actions';
import { initialReviewsState } from './reviews.models';

const without = (ids: number[], id: number) => ids.filter((item) => item !== id);

/** Фича «модерация отзывов»: редьюсер и селекторы. Этот файл менять не нужно. */
export const reviewsFeature = createFeature({
  name: 'reviews',
  reducer: createReducer(
    initialReviewsState,
    on(ReviewsPageActions.opened, (state) => ({
      ...state,
      loading: state.courseId !== null && state.courseId !== state.loadedCourseId,
      error: null,
    })),
    on(ReviewsPageActions.courseSelected, (state, { courseId }) => ({
      ...state,
      courseId,
      loading: courseId !== state.loadedCourseId,
      error: null,
    })),
    on(ReviewsApiActions.reviewsLoaded, (state, { courseId, reviews }) =>
      courseId === state.courseId ? { ...state, reviews, loadedCourseId: courseId, loading: false } : state,
    ),
    on(ReviewsApiActions.reviewsLoadFailed, (state, { error }) => ({ ...state, loading: false, error })),
    on(ReviewsPageActions.approveClicked, ReviewsPageActions.rejectClicked, (state, { id }) => ({
      ...state,
      moderatingIds: [...state.moderatingIds, id],
      error: null,
    })),
    on(ReviewsApiActions.reviewModerated, (state, { id, decision }) => ({
      ...state,
      reviews: state.reviews.map((review) => (review.id === id ? { ...review, status: decision } : review)),
      moderatingIds: without(state.moderatingIds, id),
    })),
    on(ReviewsApiActions.moderationFailed, (state, { id, error }) => ({
      ...state,
      moderatingIds: without(state.moderatingIds, id),
      error,
    })),
  ),
});
