import { Component, Input, computed, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';

import { selectCourseProgress } from './progress.selectors';

/**
 * Прогресс по одному курсу.
 *
 * TODO: компонент показывает верные числа, но создаёт новый селектор при каждом пересчёте,
 * и ни один из них не освобождается. Селектор нужен один на курс, а когда курс сменился
 * или компонент уничтожен, его память надо освободить. Правила — в задании.
 */
@Component({
  selector: 'app-course-progress',
  template: `
    @if (progress(); as p) {
      <p data-testid="progress">{{ p.title }}: {{ p.done }} of {{ p.total }} lessons ({{ p.percent }}%)</p>
    } @else {
      <p data-testid="progress">Course not found</p>
    }
  `,
})
export class CourseProgressComponent {
  private readonly store = inject(Store);
  private readonly state = this.store.selectSignal((state) => state);
  private readonly id = signal(0);

  protected readonly progress = computed(() => selectCourseProgress(this.id())(this.state()));

  @Input({ required: true })
  set courseId(id: number) {
    this.id.set(id);
  }
}
