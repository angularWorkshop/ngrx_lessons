import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Course, LevelFilter } from './courses.models';

/** Этот файл менять не нужно. */
export const CoursesPageActions = createActionGroup({
  source: 'Courses Page',
  events: {
    'Query Changed': props<{ query: string }>(),
    'Level Changed': props<{ level: LevelFilter }>(),
    'Sidebar Toggled': emptyProps(),
    Enrolled: props<{ courseId: number }>(),
  },
});

export const CoursesApiActions = createActionGroup({
  source: 'Courses API',
  events: {
    'Courses Loaded': props<{ courses: Course[] }>(),
  },
});
