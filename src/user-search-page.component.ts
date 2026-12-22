import { Component, inject } from '@angular/core';

import { UserSearchStore } from './user-search-store';

@Component({
  selector: 'app-user-search-page',
  providers: [UserSearchStore],
  template: `
    <input aria-label="Search users" [value]="store.query()" (input)="store.search($any($event.target).value)" />
    @if (store.loading()) {
      <p data-testid="loading">Searching…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Search failed: {{ error }}</p>
    }
    <ul>
      @for (user of store.users(); track user.id) {
        <li>{{ user.name }} · {{ user.email }}</li>
      }
    </ul>
  `,
})
export class UserSearchPageComponent {
  protected readonly store = inject(UserSearchStore);
}
