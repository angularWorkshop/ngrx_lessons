import { Component, inject } from '@angular/core';

import { StudentsStore } from './students-store';

@Component({
  selector: 'app-students-page',
  template: `
    <ul>
      @for (student of store.entities(); track student.id) {
        <li data-testid="student" [class.selected]="student.id === store.selectedId()" (click)="store.select(student.id)">
          {{ student.name }}
        </li>
      }
    </ul>
    @if (store.selectedEntity(); as student) {
      <aside data-testid="details">
        <h2>{{ student.name }}</h2>
        <p>{{ student.email }} · {{ student.progress }}%</p>
      </aside>
    } @else {
      <p data-testid="empty">No student selected</p>
    }
  `,
})
export class StudentsPageComponent {
  protected readonly store = inject(StudentsStore);
}
