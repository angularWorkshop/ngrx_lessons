import { Component, Input, OnInit } from '@angular/core';

import type { Task } from './task';

/**
 * Итог под списком задач.
 *
 * TODO: счётчики считаются один раз при создании компонента. Родитель отмечает задачу,
 * а итог остаётся прежним. Выведи их из входа так, чтобы они следовали за каждым новым списком.
 */
@Component({
  selector: 'app-task-summary',
  template: `
    <p data-testid="summary">
      @if (total === 0) {
        No tasks
      } @else {
        {{ doneCount }} of {{ total }} done
      }
    </p>
    @if (allDone) {
      <p data-testid="all-done">All done</p>
    }
  `,
})
export class TaskSummaryComponent implements OnInit {
  @Input({ required: true }) tasks: Task[] = [];

  total = 0;
  doneCount = 0;
  allDone = false;

  ngOnInit(): void {
    this.total = this.tasks.length;
    this.doneCount = this.tasks.filter((task) => task.done).length;
    this.allDone = this.total > 0 && this.doneCount === this.total;
  }
}
