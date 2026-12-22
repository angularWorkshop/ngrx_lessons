import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { TicketsPageActions } from './tickets.actions';
import type { TicketFilter } from './tickets.models';
import { selectTicketsView } from './tickets.selectors';

@Component({
  selector: 'app-tickets-page',
  template: `
    <nav>
      @for (tab of tabs; track tab.filter) {
        <button type="button" [attr.aria-pressed]="vm().filter === tab.filter" (click)="changeFilter(tab.filter)">
          {{ tab.label }} ({{ vm().counts[tab.filter] }})
        </button>
      }
    </nav>
    <ul>
      @for (ticket of vm().visible; track ticket.id) {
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
export class TicketsPageComponent {
  private readonly store = inject(Store);

  protected readonly tabs: { filter: TicketFilter; label: string }[] = [
    { filter: 'all', label: 'All' },
    { filter: 'open', label: 'Open' },
    { filter: 'closed', label: 'Closed' },
  ];
  protected readonly vm = this.store.selectSignal(selectTicketsView);

  changeFilter(filter: TicketFilter): void {
    this.store.dispatch(TicketsPageActions.filterChanged({ filter }));
  }

  close(ticketId: number): void {
    this.store.dispatch(TicketsPageActions.ticketClosed({ ticketId }));
  }
}
