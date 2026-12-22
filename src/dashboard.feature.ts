import { createFeature, createReducer, on } from '@ngrx/store';

import { DashboardApiActions, DashboardPageActions } from './dashboard.actions';
import { initialDashboardState } from './dashboard.models';

/**
 * Фича «дашборд»: редьюсер и селекторы полей.
 *
 * Этот файл менять не нужно.
 */
export const dashboardFeature = createFeature({
  name: 'dashboard',
  reducer: createReducer(
    initialDashboardState,
    on(DashboardPageActions.opened, DashboardPageActions.refreshClicked, (state) => ({
      ...state,
      status: 'loading' as const,
      error: null,
    })),
    on(DashboardApiActions.statsLoaded, (state, { stats }) => ({ ...state, stats, status: 'loaded' as const })),
    on(DashboardApiActions.statsLoadFailed, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  ),
});
