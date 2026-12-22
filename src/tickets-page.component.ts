import { Component, type OnInit, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';

import { TicketsApiActions } from './tickets.actions';
import { ticketsFeature } from './tickets.feature';
import type { Ticket, TicketFilter } from './tickets.models';

/**
 * Страница тикетов поддержки.
 *
 * TODO: компонент сам подписывается на Store, держит фильтр у себя, фильтрует и считает,
 * а закрытый тикет отправляет в Store под видом ответа API. Оставь компоненту только чтение
 * из Store через селектор и отправку действий страницы. Правила — в задании.
 */
@Component({
  selector: 'app-tickets-page',
  template: `
    <nav>
      @for (tab of tabs; track tab.filter) {
        <button type="button" [attr.aria-pressed]="filter() === tab.filter" (click)="changeFilter(tab.filter)">
          {{ tab.label }} ({{ count(tab.filter) }})
        </button>
      }
    </nav>
    <ul>
      @for (ticket of visible(); track ticket.id) {
        <li>
          <span data-testid="ticket">#{{ ticket.id }} {{ ticket.title }} · {{ ticket.status }}</span>
          @if (ticket.status === 'open') {
            <button type="button" (click)="close(ticket.id)">Close</button>
          }
        </li>
      } @empty {
        <li data-testid="empty">No tickets</li>
      }
    </ul>
  `,
})
export class TicketsPageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly tabs: { filter: TicketFilter; label: string }[] = [
    { filter: 'all', label: 'All' },
    { filter: 'open', label: 'Open' },
    { filter: 'closed', label: 'Closed' },
  ];
  protected readonly filter = signal<TicketFilter>('all');
  protected tickets: Ticket[] = [];

  ngOnInit(): void {
    this.store.select(ticketsFeature.selectTickets).subscribe((tickets) => (this.tickets = tickets));
  }

  visible(): Ticket[] {
    const filter = this.filter();
    return filter === 'all' ? this.tickets : this.tickets.filter((ticket) => ticket.status === filter);
  }

  count(filter: TicketFilter): number {
    return filter === 'all' ? this.tickets.length : this.tickets.filter((ticket) => ticket.status === filter).length;
  }

  changeFilter(filter: TicketFilter): void {
    this.filter.set(filter);
  }

  close(ticketId: number): void {
    const tickets = this.tickets.map((ticket) => (ticket.id === ticketId ? { ...ticket, status: 'closed' as const } : ticket));
    this.store.dispatch(TicketsApiActions.ticketsLoaded({ tickets }));
  }
}
