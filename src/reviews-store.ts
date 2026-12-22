import { inject } from '@angular/core';
import { patchState, signalStore, withMethods } from '@ngrx/signals';

import { ReviewsApi } from './api';
import { setError, setFulfilled, setPending, withRequestStatus } from './request-status.feature';

/**
 * Второй стор с той же фичей: отправка отзыва о курсе через async/await.
 * Этот файл менять не нужно.
 */
export const ReviewsStore = signalStore(
  { providedIn: 'root' },
  withRequestStatus(),
  withMethods((store, api = inject(ReviewsApi)) => ({
    async submit(courseId: number, text: string): Promise<void> {
      patchState(store, setPending());
      try {
        await api.submit(courseId, text);
        patchState(store, setFulfilled());
      } catch (error) {
        patchState(store, setError(error));
      }
    },
  })),
);
