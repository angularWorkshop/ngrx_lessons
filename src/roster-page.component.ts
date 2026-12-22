import { Component, inject } from '@angular/core';

import { RosterStore } from './roster-store';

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
      @for (group of roster.groups(); track group) {
        <option [value]="group">Group {{ group }}</option>
      }
    </select>
    <button data-testid="sort-name" (click)="roster.setSort('name')">By name</button>
    <button data-testid="sort-progress" (click)="roster.setSort('progress')">By progress</button>

    <p data-testid="completed">Completed: {{ roster.counts().completed }}</p>
    <p data-testid="at-risk">At risk: {{ roster.counts().atRisk }}</p>

    @if (roster.visible().length) {
      <table>
        @for (student of roster.visible(); track student.id) {
          <tr data-testid="student">
            <td>{{ student.name }}</td>
            <td>{{ student.progress }}%</td>
          </tr>
        }
      </table>
    } @else {
      <p data-testid="empty">No students match</p>
    }
    <p data-testid="footer">
      Showing {{ roster.visible().length }} of {{ roster.counts().total }} · average {{ roster.averageProgress() }}%
    </p>
  `,
})
export class RosterPageComponent {
  protected readonly roster = inject(RosterStore);
}
