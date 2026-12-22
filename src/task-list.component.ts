import { Component, inject } from '@angular/core';

import { TasksStore } from './tasks-store';

/**
 * Список задач.
 *
 * TODO: список только показывает задачи. Добавь форму новой задачи (поле aria-label="New task" и кнопка Add,
 * после добавления поле очищается), флажок «сделано» и кнопку Delete в каждой строке.
 */
@Component({
  selector: 'app-task-list',
  template: `
    <ul>
      @for (task of store.visibleTasks(); track task.id) {
        <li data-testid="task" [class.done]="task.done">
          <span>{{ task.title }}</span>
        </li>
      }
    </ul>
    <p data-testid="open">Open: {{ store.openCount() }}</p>
  `,
})
export class TaskListComponent {
  protected readonly store = inject(TasksStore);
}
