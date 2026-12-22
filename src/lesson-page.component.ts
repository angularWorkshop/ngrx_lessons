import { Component, computed, inject, resource, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LessonsApi } from './lessons-api';

export type LessonTab = 'content' | 'notes';

/**
 * Страница урока: /courses/:courseId/lessons/:lessonId?tab=notes
 *
 * TODO: страница читает параметры из снимка ActivatedRoute один раз. Переход «Next lesson»
 * переиспользует компонент, и снимок остаётся старым. Получай courseId, lessonId и tab
 * входами компонента, а не через ActivatedRoute. Правила — в задании.
 */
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
      <a data-testid="next" [routerLink]="['../', nextLessonId()]">Next lesson</a>
    }
  `,
})
export class LessonPageComponent {
  private readonly api = inject(LessonsApi);
  private readonly route = inject(ActivatedRoute);

  private readonly _courseId = signal(Number(this.route.snapshot.paramMap.get('courseId')));
  private readonly _lessonId = signal(Number(this.route.snapshot.paramMap.get('lessonId')));
  private readonly _tab = signal<LessonTab>(this.route.snapshot.queryParamMap.get('tab') === 'notes' ? 'notes' : 'content');

  readonly activeTab = this._tab.asReadonly();

  protected readonly ids = computed(() => ({ courseId: this._courseId(), lessonId: this._lessonId() }));

  protected readonly nextLessonId = computed(() => this._lessonId() + 1);

  protected readonly lesson = resource({
    params: () => this.ids(),
    loader: ({ params, abortSignal }) => this.api.lesson(params.courseId, params.lessonId, abortSignal),
  });
}
