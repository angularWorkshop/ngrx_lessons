import { createSelector } from '@ngrx/store';

import { ticketsFeature } from './tickets.feature';
import type { TicketsView } from './tickets.models';

/**
 * Модель страницы тикетов.
 *
 * TODO: собери из Store всё, что показывает страница: фильтр, видимые тикеты, счётчики
 * по каждому фильтру. Правила — в задании.
 */
export const selectTicketsView = createSelector(
  ticketsFeature.selectTicketsState,
  (): TicketsView => ({ filter: 'all', visible: [], counts: { all: 0, open: 0, closed: 0 } }),
);
