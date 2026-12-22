import { Component, computed, signal } from '@angular/core';

import { INITIAL_TASKS, type Task, type TaskFilter } from './task';
import { TaskSummaryComponent } from './task-summary.component';

@Component({
  selector: 'app-task-list',
  imports: [TaskSummaryComponent],
  template: `
    <nav>
      <button data-testid="filter-all" (click)="setFilter('all')">All</button>
      <button data-testid="filter-active" (click)="setFilter('active')">Active</button>
      <button data-testid="filter-done" (click)="setFilter('done')">Done</button>
    </nav>
    <ul>
      @for (task of visibleTasks(); track task.id) {
        <li data-testid="task" (click)="select(task.id)">{{ task.title }}</li>
      }
    </ul>
    @if (selectedTask(); as task) {
      <section data-testid="details">{{ task.title }} ({{ task.done ? 'done' : 'active' }})</section>
    }
    <app-task-summary [tasks]="tasks()" />
  `,
})
export class TaskListComponent {
  readonly tasks = signal<Task[]>([...INITIAL_TASKS]);
  readonly filter = signal<TaskFilter>('all');
  readonly selectedId = signal<number | null>(null);

  readonly visibleTasks = computed(() => {
    const filter = this.filter();
    const tasks = this.tasks();
    if (filter === 'all') return tasks;
    return tasks.filter((task) => task.done === (filter === 'done'));
  });

  readonly selectedTask = computed(() => this.tasks().find((task) => task.id === this.selectedId()) ?? null);

  setFilter(filter: TaskFilter): void {
    this.filter.set(filter);
  }

  select(id: number): void {
    this.selectedId.set(id);
  }

  add(title: string): void {
    const text = title.trim();
    if (!text) return;
    this.tasks.update((tasks) => {
      const id = Math.max(0, ...tasks.map((task) => task.id)) + 1;
      return [...tasks, { id, title: text, done: false }];
    });
  }

  toggle(id: number): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  rename(id: number, title: string): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, title } : task)));
  }

  remove(id: number): void {
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
  }
}
