import { signalStoreFeature, withComputed, withState } from '@ngrx/signals';

export type RequestStatus = 'idle' | 'pending' | 'fulfilled' | { error: string };

export interface RequestStatusState {
  requestStatus: RequestStatus;
}

/*
 * Фича статуса запроса для любого стора: поле состояния requestStatus и вычисляемые isPending, isFulfilled, error.
 * setPending, setFulfilled и setError возвращают часть состояния для patchState.
 *
 * TODO: сейчас здесь заглушки нужной формы. Допиши фичу и функции. Правила — в задании к уроку.
 */
export function withRequestStatus() {
  return signalStoreFeature(
    withState<RequestStatusState>({ requestStatus: 'idle' }),
    withComputed(() => ({
      isPending: () => false,
      isFulfilled: () => false,
      error: (): string | null => null,
    })),
  );
}

export function setPending(): RequestStatusState {
  return { requestStatus: 'idle' };
}

export function setFulfilled(): RequestStatusState {
  return { requestStatus: 'idle' };
}

export function setError(error: unknown): RequestStatusState {
  return { requestStatus: 'idle' };
}
