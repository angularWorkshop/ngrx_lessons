import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Course } from './progress.models';

/** Этот файл менять не нужно. */
export const ProgressApiActions = createActionGroup({
  source: 'Progress API',
  events: {
    'Courses Loaded': props<{ courses: Course[] }>(),
  },
});

export const LessonPageActions = createActionGroup({
  source: 'Lesson Page',
  events: {
    'Lesson Completed': props<{ courseId: number; lessonId: number }>(),
  },
});

export const LayoutActions = createActionGroup({
  source: 'Layout',
  events: {
    'Theme Toggled': emptyProps(),
  },
});
