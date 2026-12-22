import { Component, inject } from '@angular/core';

import { PaymentsTable, type SortColumn } from './payments-table';

@Component({
  selector: 'app-payments-page',
  providers: [PaymentsTable],
  template: `
    <input aria-label="Search by student" [value]="table.query()" (input)="table.search($any($event.target).value)" />
    <table>
      <thead>
        <tr>
          <th>Student</th>
          <th><button type="button" data-testid="sort-date" (click)="sortBy('date')">Date{{ arrow('date') }}</button></th>
          <th><button type="button" data-testid="sort-amount" (click)="sortBy('amount')">Amount{{ arrow('amount') }}</button></th>
        </tr>
      </thead>
      <tbody>
        @for (payment of table.rows(); track payment.id) {
          <tr>
            <td>{{ payment.student }}</td>
            <td data-testid="date">{{ payment.date }}</td>
            <td data-testid="amount">{{ payment.amount }}</td>
          </tr>
        }
      </tbody>
    </table>
    <nav>
      <button type="button" data-testid="prev" [disabled]="table.page() === 1" (click)="goTo(table.page() - 1)">Prev</button>
      <span data-testid="page">Page {{ table.page() }} of {{ table.pageCount() }}</span>
      <button
        type="button"
        data-testid="next"
        [disabled]="table.page() === table.pageCount()"
        (click)="goTo(table.page() + 1)"
      >
        Next
      </button>
    </nav>
  `,
})
export class PaymentsPageComponent {
  protected readonly table = inject(PaymentsTable);

  protected arrow(column: SortColumn): string {
    if (this.table.sort() !== column) return '';
    return this.table.dir() === 'asc' ? ' ↑' : ' ↓';
  }

  protected sortBy(column: SortColumn): void {
    void this.table.sortBy(column);
  }

  protected goTo(page: number): void {
    void this.table.goToPage(page);
  }
}
