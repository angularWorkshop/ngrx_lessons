import { Component, inject } from '@angular/core';

import { TasksStore } from './tasks-store';

@Component({
  selector: 'app-task-list',
  template: `
    <form (submit)="$event.preventDefault(); store.add(title.value); title.value = ''">
      <input #title aria-label="New task" />
      <button type="submit">Add</button>
    </form>
    <ul>
      @for (task of store.visibleTasks(); track task.id) {
        <li data-testid="task" [class.done]="task.done">
          <input type="checkbox" [checked]="task.done" (change)="store.toggle(task.id)" />
          <span>{{ task.title }}</span>
          <button type="button" (click)="store.remove(task.id)">Delete</button>
        </li>
      }
    </ul>
    <p data-testid="open">Open: {{ store.openCount() }}</p>
  `,
})
export class TaskListComponent {
  protected readonly store = inject(TasksStore);
}
