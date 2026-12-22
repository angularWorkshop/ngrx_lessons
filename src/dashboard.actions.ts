import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { DashboardStats } from './dashboard.models';

/** Этот файл менять не нужно. */
export const DashboardPageActions = createActionGroup({
  source: 'Dashboard Page',
  events: {
    Opened: emptyProps(),
    'Refresh Clicked': emptyProps(),
  },
});

export const DashboardApiActions = createActionGroup({
  source: 'Dashboard API',
  events: {
    'Stats Loaded': props<{ stats: DashboardStats }>(),
    'Stats Load Failed': props<{ error: string }>(),
  },
});
