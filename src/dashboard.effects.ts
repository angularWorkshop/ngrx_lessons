import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, retry, switchMap, throwError, timer } from 'rxjs';

import { DashboardApi } from './dashboard-api';
import { DashboardApiActions, DashboardPageActions } from './dashboard.actions';
import { MAX_RETRIES, isRetryable, retryDelay } from './retry-policy';

export const loadStats = createEffect(
  (actions$ = inject(Actions), api = inject(DashboardApi)) =>
    actions$.pipe(
      ofType(DashboardPageActions.opened, DashboardPageActions.refreshClicked),
      switchMap(() =>
        api.loadStats().pipe(
          retry({
            count: MAX_RETRIES,
            delay: (error: unknown, retryNumber) =>
              isRetryable(error) ? timer(retryDelay(retryNumber)) : throwError(() => error),
          }),
          map((stats) => DashboardApiActions.statsLoaded({ stats })),
          catchError((error: unknown) =>
            of(DashboardApiActions.statsLoadFailed({ error: error instanceof Error ? error.message : String(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);
