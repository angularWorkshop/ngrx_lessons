import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, retry, switchMap } from 'rxjs';

import { DashboardApi } from './dashboard-api';
import { DashboardApiActions, DashboardPageActions } from './dashboard.actions';
import { MAX_RETRIES } from './retry-policy';

/**
 * Загрузка статистики дашборда.
 *
 * TODO: эффект повторяет запрос сразу и на любую ошибку, даже на 404, и сервер, который и так
 * перегружен, получает пачку запросов подряд. Повторяй только то, что имеет смысл повторять,
 * и с паузой из retry-policy.ts. Правила — в задании.
 */
export const loadStats = createEffect(
  (actions$ = inject(Actions), api = inject(DashboardApi)) =>
    actions$.pipe(
      ofType(DashboardPageActions.opened, DashboardPageActions.refreshClicked),
      switchMap(() =>
        api.loadStats().pipe(
          retry(MAX_RETRIES),
          map((stats) => DashboardApiActions.statsLoaded({ stats })),
          catchError((error: unknown) =>
            of(DashboardApiActions.statsLoadFailed({ error: error instanceof Error ? error.message : String(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);
