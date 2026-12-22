import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, type OnInit, inject } from '@angular/core';
import { type Observable, of } from 'rxjs';

import { COURSE_LESSONS } from './course-lessons';
import { ProgressStore } from './progress-store';

/**
 * Старый компонент: список уроков на async pipe.
 * Его писали под стор на BehaviorSubject, и он должен работать без правок.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-lesson-checklist',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.completedIds$ | async; as done) {
      <ul>
        @for (lesson of lessons; track lesson.id) {
          <li data-testid="lesson">
            <span (click)="store.open(lesson.id)">{{ lesson.title }}</span>
            @if (done.includes(lesson.id)) {
              <button data-testid="toggle" (click)="store.reopen(lesson.id)">Reopen</button>
            } @else {
              <button data-testid="toggle" (click)="store.complete(lesson.id)">Complete</button>
            }
          </li>
        }
      </ul>
    }
    <p data-testid="last-opened">Last opened: {{ (lastOpenedId$ | async) ?? 'none' }}</p>
  `,
})
export class LessonChecklistComponent implements OnInit {
  protected readonly store = inject(ProgressStore);
  protected readonly lessons = COURSE_LESSONS;
  protected lastOpenedId$: Observable<number | null> = of(null);

  ngOnInit(): void {
    this.lastOpenedId$ = this.store.select((state) => state.lastOpenedId);
  }
}
