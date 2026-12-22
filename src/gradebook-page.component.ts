import { Component } from '@angular/core';
import { dispatch, select } from '@ngxs/store';

import { ClearGroup, SelectGroup } from './gradebook.actions';
import { GradebookState } from './gradebook.state';
import { GROUPS } from './students-api';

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

  protected readonly selectGroup = dispatch(SelectGroup);
  protected readonly clearGroup = dispatch(ClearGroup);
}
