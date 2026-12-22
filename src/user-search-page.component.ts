import { Component, inject } from '@angular/core';

import { UserSearchStore } from './user-search-store';

/**
 * Страница поиска пользователей.
 *
 * TODO: стор поиска нужен только этой странице: у каждой открытой страницы свой стор,
 * при закрытии страницы он уничтожается вместе с запросом. Подключи его так.
 * Покажи <p data-testid="loading">Searching…</p>, пока идёт запрос,
 * и <p data-testid="error">Search failed: {{ текст ошибки }}</p>, если он упал.
 */
@Component({
  selector: 'app-user-search-page',
  template: `
    <input aria-label="Search users" [value]="store.query()" (input)="store.search($any($event.target).value)" />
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
