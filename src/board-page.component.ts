import { Component, computed, inject, type OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { BoardStore } from './board-store';
import { PEOPLE, STATUSES, type TaskStatus } from './task';

/**
 * Страница доски: /boards/:boardId?q=…&assignee=…
 *
 * TODO: фильтры живут только в полях ввода и пропадают при перезагрузке, а переход на другую доску
 * по ссылке оставляет на экране старую. Сделай URL источником правды для доски и фильтров.
 * Правила — в задании к уроку.
 */
@Component({
  selector: 'app-board-page',
  template: `
    <input aria-label="Search tasks" />
    <select aria-label="Assignee">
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
              <button type="button" [attr.data-move]="target" (click)="store.move(task.id, target)">
                {{ target }}
              </button>
            }
          </article>
        }
      </section>
    }
  `,
})
export class BoardPageComponent implements OnInit {
  protected readonly store = inject(BoardStore);
  private readonly route = inject(ActivatedRoute);

  protected readonly people = PEOPLE;

  protected readonly columns = computed(() =>
    STATUSES.map((status) => ({ status, tasks: this.store.tasks().filter((task) => task.status === status) })),
  );

  ngOnInit(): void {
    void this.store.open(this.route.snapshot.paramMap.get('boardId') ?? '');
  }

  protected targets(status: TaskStatus): TaskStatus[] {
    return STATUSES.filter((target) => target !== status);
  }
}
