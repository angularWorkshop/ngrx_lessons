export type TicketStatus = 'open' | 'closed';
export type TicketFilter = TicketStatus | 'all';

export interface Ticket {
  id: number;
  title: string;
  status: TicketStatus;
}

/** Всё, что нужно странице тикетов, одним объектом. */
export interface TicketsView {
  filter: TicketFilter;
  visible: Ticket[];
  counts: Record<TicketFilter, number>;
}

/**
 * Состояние фичи «тикеты поддержки».
 *
 * Этот файл менять не нужно.
 */
export interface TicketsState {
  tickets: Ticket[];
  filter: TicketFilter;
}

export const initialTicketsState: TicketsState = { tickets: [], filter: 'all' };
