import { Component, signal } from '@angular/core';

import { INITIAL_TASKS, type Task, type TaskFilter } from './task';
import { TaskSummaryComponent } from './task-summary.component';

/**
 * Список задач с фильтром и панелью выбранной задачи.
 *
 * TODO: отфильтрованный список и выбранная задача хранятся копиями, и каждый метод должен
 * не забыть их обновить. Отметь задачу под фильтром Active или переименуй выбранную —
 * экран покажет старое. Оставь в сигналах только то, что нельзя вычислить. Правила — в задании к уроку.
 */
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
  readonly visibleTasks = signal<Task[]>([...INITIAL_TASKS]);
  readonly selectedTask = signal<Task | null>(null);

  setFilter(filter: TaskFilter): void {
    this.filter.set(filter);
    this.visibleTasks.set(
      filter === 'all' ? this.tasks() : this.tasks().filter((task) => task.done === (filter === 'done')),
    );
  }

  select(id: number): void {
    this.selectedTask.set(this.tasks().find((task) => task.id === id) ?? null);
  }

  add(title: string): void {
    const text = title.trim();
    if (!text) return;
    const id = Math.max(0, ...this.tasks().map((task) => task.id)) + 1;
    const task: Task = { id, title: text, done: false };
    this.tasks.update((tasks) => [...tasks, task]);
    this.visibleTasks.update((tasks) => [...tasks, task]);
  }

  toggle(id: number): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  rename(id: number, title: string): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, title } : task)));
  }

  remove(id: number): void {
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
    this.visibleTasks.update((tasks) => tasks.filter((task) => task.id !== id));
  }
}
