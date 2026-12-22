import { Component } from '@angular/core';
import { select } from '@ngxs/store';

import { GradebookState } from './gradebook.state';
import { GROUPS } from './students-api';

/**
 * Страница журнала. Шаблон и чтение состояния готовы.
 *
 * TODO: кнопки групп и «Clear» ничего не отправляют. Преврати их в действия из gradebook.actions.ts.
 */
@Component({
  selector: 'app-gradebook-page',
  template: `
    <nav>
      @for (group of groups; track group.id) {
        <button type="button" [attr.data-group]="group.id" [class.active]="groupId() === group.id" (click)="selectGroup(group.id)">
          {{ group.name }}
        </button>
      }
      <button type="button" data-testid="clear" (click)="clearGroup()">Clear</button>
    </nav>
    @if (status() === 'loading') {
      <p data-testid="loading">Loading…</p>
    }
    @if (status() === 'error') {
      <p data-testid="error">Failed to load: {{ error() }}</p>
    }
    <ul>
      @for (student of students(); track student.id) {
        <li>{{ student.name }}</li>
      }
    </ul>
  `,
})
export class GradebookPageComponent {
  protected readonly groups = GROUPS;
  protected readonly groupId = select(GradebookState.groupId);
  protected readonly students = select(GradebookState.students);
  protected readonly status = select(GradebookState.status);
  protected readonly error = select(GradebookState.error);

  protected selectGroup(_groupId: number): void {}

  protected clearGroup(): void {}
}
