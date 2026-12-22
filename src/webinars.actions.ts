import { createActionGroup, props } from '@ngrx/store';

import type { Webinar, WebinarsFilter } from './webinars.models';

/** Этот файл менять не нужно. */
export const WebinarsActions = createActionGroup({
  source: 'Webinars',
  events: {
    'Webinars Loaded': props<{ webinars: Webinar[] }>(),
    'Seat Booked': props<{ id: number }>(),
    'Booking Canceled': props<{ id: number }>(),
    'Filter Changed': props<{ filter: WebinarsFilter }>(),
  },
});
