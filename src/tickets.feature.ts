import { createFeature, createReducer, on } from '@ngrx/store';

import { TicketsApiActions, TicketsPageActions } from './tickets.actions';
import { initialTicketsState } from './tickets.models';

/**
 * Фича «тикеты»: редьюсер и селекторы полей selectTickets, selectFilter.
 *
 * Этот файл менять не нужно.
 */
export const ticketsFeature = createFeature({
  name: 'tickets',
  reducer: createReducer(
    initialTicketsState,
    on(TicketsApiActions.ticketsLoaded, (state, { tickets }) => ({ ...state, tickets })),
    on(TicketsPageActions.filterChanged, (state, { filter }) => ({ ...state, filter })),
    on(TicketsPageActions.ticketClosed, (state, { ticketId }) => ({
      ...state,
      tickets: state.tickets.map((ticket) => (ticket.id === ticketId ? { ...ticket, status: 'closed' as const } : ticket)),
    })),
  ),
});
