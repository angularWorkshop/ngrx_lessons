import { Component, Input, computed, signal } from '@angular/core';

import type { Task } from './task';

@Component({
  selector: 'app-task-summary',
  template: `
    <p data-testid="summary">
      @if (total() === 0) {
        No tasks
      } @else {
        {{ doneCount() }} of {{ total() }} done
      }
    </p>
    @if (allDone()) {
      <p data-testid="all-done">All done</p>
    }
  `,
})
export class TaskSummaryComponent {
  private readonly list = signal<Task[]>([]);

  @Input({ required: true })
  set tasks(tasks: Task[]) {
    this.list.set(tasks);
  }

  readonly total = computed(() => this.list().length);
  readonly doneCount = computed(() => this.list().filter((task) => task.done).length);
  readonly allDone = computed(() => this.total() > 0 && this.doneCount() === this.total());
}
