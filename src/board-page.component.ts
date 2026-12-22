import { Component, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, type Params } from '@angular/router';

import { BoardStore } from './board-store';
import { PEOPLE, STATUSES, type TaskStatus } from './task';

@Component({
  selector: 'app-board-page',
  template: `
    <input aria-label="Search tasks" [value]="q()" (input)="setQuery($any($event.target).value)" />
    <select aria-label="Assignee" [value]="assignee()" (change)="setAssignee($any($event.target).value)">
      <option value="">Everyone</option>
      @for (person of people; track person) {
        <option [value]="person">{{ person }}</option>
      }
    </select>
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    @for (column of columns(); track column.status) {
      <section [attr.data-column]="column.status">
        <h2>{{ column.status }} ({{ column.tasks.length }})</h2>
        @for (task of column.tasks; track task.id) {
          <article [attr.data-task]="task.id">
            <span>{{ task.title }}</span>
            @for (target of targets(task.status); track target) {
              <button
                type="button"
                [attr.data-move]="target"
                [disabled]="store.saving().includes(task.id)"
                (click)="store.move(task.id, target)"
              >
                {{ target }}
              </button>
            }
          </article>
        }
      </section>
    }
  `,
})
export class BoardPageComponent {
  protected readonly store = inject(BoardStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly params = toSignal(this.route.paramMap, { requireSync: true });
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly boardId = computed(() => this.params().get('boardId') ?? '');
  readonly q = computed(() => this.query().get('q') ?? '');
  readonly assignee = computed(() => this.query().get('assignee') ?? '');

  protected readonly people = PEOPLE;

  protected readonly columns = computed(() => {
    const text = this.q().trim().toLowerCase();
    const who = this.assignee();
    const tasks = this.store
      .tasks()
      .filter((task) => (!who || task.assignee === who) && task.title.toLowerCase().includes(text));
    return STATUSES.map((status) => ({ status, tasks: tasks.filter((task) => task.status === status) }));
  });

  constructor() {
    effect(() => {
      const boardId = this.boardId();
      untracked(() => void this.store.open(boardId));
    });
  }

  protected targets(status: TaskStatus): TaskStatus[] {
    return STATUSES.filter((target) => target !== status);
  }

  setQuery(q: string): Promise<boolean> {
    return this.setParams({ q: q || null });
  }

  setAssignee(assignee: string): Promise<boolean> {
    return this.setParams({ assignee: assignee || null });
  }

  private setParams(queryParams: Params): Promise<boolean> {
    return this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge' });
  }
}
