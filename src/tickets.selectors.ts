import { createSelector } from '@ngrx/store';

import { ticketsFeature } from './tickets.feature';
import type { TicketsView } from './tickets.models';

export const selectTicketsView = createSelector(
  ticketsFeature.selectTickets,
  ticketsFeature.selectFilter,
  (tickets, filter): TicketsView => {
    const open = tickets.filter((ticket) => ticket.status === 'open').length;
    return {
      filter,
      visible: filter === 'all' ? tickets : tickets.filter((ticket) => ticket.status === filter),
      counts: { all: tickets.length, open, closed: tickets.length - open },
    };
  },
);
