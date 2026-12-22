import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Decision, Review } from './reviews.models';

/** Этот файл менять не нужно. */
export const ReviewsPageActions = createActionGroup({
  source: 'Reviews Page',
  events: {
    Opened: emptyProps(),
    'Course Selected': props<{ courseId: number }>(),
    'Approve Clicked': props<{ id: number }>(),
    'Reject Clicked': props<{ id: number }>(),
  },
});

export const ReviewsApiActions = createActionGroup({
  source: 'Reviews API',
  events: {
    'Reviews Loaded': props<{ courseId: number; reviews: Review[] }>(),
    'Reviews Load Failed': props<{ error: string }>(),
    'Review Moderated': props<{ id: number; decision: Decision }>(),
    'Moderation Failed': props<{ id: number; error: string }>(),
  },
});
