import { Component, Input, computed, inject, numberAttribute, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LessonsApi } from './lessons-api';

export type LessonTab = 'content' | 'notes';

@Component({
  selector: 'app-lesson-page',
  imports: [RouterLink],
  template: `
    @if (!ids()) {
      <p data-testid="not-found">Lesson not found</p>
    } @else {
      @if (lesson.isLoading()) {
        <p data-testid="loading">Loading…</p>
      }
      @if (lesson.status() === 'error') {
        <p data-testid="error">Failed to load lesson</p>
      }
      @if (lesson.hasValue()) {
        <h1 data-testid="title">{{ lesson.value()?.title }}</h1>
        @if (activeTab() === 'notes') {
          <section data-testid="notes">{{ lesson.value()?.notes }}</section>
        } @else {
          <section data-testid="content">{{ lesson.value()?.content }}</section>
        }
      }
      <a data-testid="next" [routerLink]="['../', nextLessonId()]" queryParamsHandling="preserve">Next lesson</a>
    }
  `,
})
export class LessonPageComponent {
  private readonly api = inject(LessonsApi);

  private readonly _courseId = signal(Number.NaN);
  private readonly _lessonId = signal(Number.NaN);
  private readonly _tab = signal<LessonTab>('content');

  @Input({ required: true, transform: numberAttribute })
  set courseId(value: number) {
    this._courseId.set(value);
  }

  @Input({ required: true, transform: numberAttribute })
  set lessonId(value: number) {
    this._lessonId.set(value);
  }

  @Input()
  set tab(value: string | undefined) {
    this._tab.set(value === 'notes' ? 'notes' : 'content');
  }

  readonly activeTab = this._tab.asReadonly();

  protected readonly ids = computed(() => {
    const courseId = this._courseId();
    const lessonId = this._lessonId();
    return Number.isInteger(courseId) && Number.isInteger(lessonId) ? { courseId, lessonId } : undefined;
  });

  protected readonly nextLessonId = computed(() => this._lessonId() + 1);

  protected readonly lesson = resource({
    params: () => this.ids(),
    loader: ({ params, abortSignal }) => this.api.lesson(params.courseId, params.lessonId, abortSignal),
  });
}
