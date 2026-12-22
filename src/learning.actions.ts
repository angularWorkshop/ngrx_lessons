import { createActionGroup, props } from '@ngrx/store';

import type { Lesson } from './learning.models';

/** Этот файл менять не нужно. */
export const LessonsSearchActions = createActionGroup({
  source: 'Lessons Search',
  events: {
    'Query Changed': props<{ query: string }>(),
  },
});

export const LessonPlayerActions = createActionGroup({
  source: 'Lesson Player',
  events: {
    'Lesson Completed': props<{ lessonId: number }>(),
  },
});

export const QuizPageActions = createActionGroup({
  source: 'Quiz Page',
  events: {
    'Submit Clicked': props<{ answers: number[] }>(),
  },
});

export const LearningApiActions = createActionGroup({
  source: 'Learning API',
  events: {
    'Search Succeeded': props<{ lessons: Lesson[] }>(),
    'Search Failed': props<{ error: string }>(),
    'Progress Saved': props<{ lessonId: number }>(),
    'Progress Save Failed': props<{ lessonId: number; error: string }>(),
    'Quiz Submitted': props<{ score: number }>(),
    'Quiz Submit Failed': props<{ error: string }>(),
  },
});
