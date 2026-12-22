import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { lessonsFeature } from './lessons.feature';

/**
 * TODO: страница читает адрес сама, один раз при создании. Переведи её на селекторы
 * из route.selectors.ts: всё, что видно на странице, берётся из стора.
 */
@Component({
  selector: 'app-lesson-page',
  imports: [RouterLink],
  template: `
    @if (lesson(); as lesson) {
      <h1 data-testid="title">{{ lesson.title }}</h1>
      <p data-testid="tab">Tab: {{ tab }}</p>
      @if (nextLessonId(); as nextId) {
        <a data-testid="next" [routerLink]="['/courses', courseId, 'lessons', nextId]">Next lesson</a>
      }
    } @else {
      <p data-testid="not-found">Lesson not found</p>
    }
  `,
})
export class LessonPageComponent {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);

  private readonly lessons = this.store.selectSignal(lessonsFeature.selectLessons);
  protected readonly courseId = Number(this.route.parent?.snapshot.paramMap.get('courseId'));
  private readonly lessonId = Number(this.route.snapshot.paramMap.get('lessonId'));
  protected readonly tab = this.route.snapshot.queryParamMap.get('tab') ?? 'video';

  private readonly courseLessons = computed(() =>
    this.lessons()
      .filter((lesson) => lesson.courseId === this.courseId)
      .sort((a, b) => a.order - b.order),
  );
  protected readonly lesson = computed(() => this.courseLessons().find((lesson) => lesson.id === this.lessonId) ?? null);
  protected readonly nextLessonId = computed(() => {
    const lessons = this.courseLessons();
    const index = lessons.findIndex((lesson) => lesson.id === this.lessonId);
    return index < 0 ? null : (lessons[index + 1]?.id ?? null);
  });
}
