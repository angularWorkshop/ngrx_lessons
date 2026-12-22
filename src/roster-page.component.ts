import { Component, inject } from '@angular/core';

import { RosterStore } from './roster-store';

/**
 * Страница списка студентов.
 *
 * TODO: добавь варианты групп в выпадающий список, счётчики Completed и At risk, строку-итог
 * под таблицей и текст для пустого результата. Всё это уже есть в сторе: компонент только читает.
 */
@Component({
  selector: 'app-roster-page',
  template: `
    <input
      data-testid="search"
      aria-label="Search students"
      [value]="roster.query()"
      (input)="roster.setQuery($any($event.target).value)"
    />
    <select data-testid="group" (change)="roster.setGroup($any($event.target).value)">
      <option value="all">All groups</option>
    </select>
    <button data-testid="sort-name" (click)="roster.setSort('name')">By name</button>
    <button data-testid="sort-progress" (click)="roster.setSort('progress')">By progress</button>

    <table>
      @for (student of roster.visible(); track student.id) {
        <tr data-testid="student">
          <td>{{ student.name }}</td>
          <td>{{ student.progress }}%</td>
        </tr>
      }
    </table>
  `,
})
export class RosterPageComponent {
  protected readonly roster = inject(RosterStore);
}
