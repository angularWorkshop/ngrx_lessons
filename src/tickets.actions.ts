import { createActionGroup, props } from '@ngrx/store';

import type { Ticket, TicketFilter } from './tickets.models';

/** Этот файл менять не нужно. */
export const TicketsPageActions = createActionGroup({
  source: 'Tickets Page',
  events: {
    'Filter Changed': props<{ filter: TicketFilter }>(),
    'Ticket Closed': props<{ ticketId: number }>(),
  },
});

export const TicketsApiActions = createActionGroup({
  source: 'Tickets API',
  events: {
    'Tickets Loaded': props<{ tickets: Ticket[] }>(),
  },
});
