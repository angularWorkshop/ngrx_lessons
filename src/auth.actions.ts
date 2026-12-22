import { createActionGroup, emptyProps } from '@ngrx/store';

/**
 * Действия фичи входа. Она остаётся на NgRx Store: переезжают не все фичи сразу.
 *
 * Этот файл менять не нужно.
 */
export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Logged Out': emptyProps(),
  },
});
