import { Component, DestroyRef, Input, computed, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';

import { selectCourseProgress, type CourseProgressSelector } from './progress.selectors';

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
  private readonly selector = signal<CourseProgressSelector | null>(null);
  private currentId: number | null = null;

  protected readonly progress = computed(() => this.selector()?.(this.state()) ?? null);

  @Input({ required: true })
  set courseId(id: number) {
    if (id === this.currentId) return;
    this.currentId = id;
    this.selector()?.release();
    this.selector.set(selectCourseProgress(id));
  }

  constructor() {
    inject(DestroyRef).onDestroy(() => this.selector()?.release());
  }
}
