import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, exhaustMap, pipe, tap } from 'rxjs';

import { CoursesApi, type Course } from './api';
import { setError, setFulfilled, setPending, withRequestStatus } from './request-status.feature';

export const CoursesStore = signalStore(
  { providedIn: 'root' },
  withState<{ courses: Course[] }>({ courses: [] }),
  withRequestStatus(),
  withMethods((store, api = inject(CoursesApi)) => ({
    load: rxMethod<void>(
      pipe(
        exhaustMap(() => {
          patchState(store, setPending());
          return api.list().pipe(
            tap((courses) => patchState(store, { courses }, setFulfilled())),
            catchError((error: unknown) => {
              patchState(store, setError(error));
              return EMPTY;
            }),
          );
        }),
      ),
    ),
  })),
);
