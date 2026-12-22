import { Injectable, computed, signal } from '@angular/core';

import { LESSONS, type Lesson } from './lessons';

/**
 * Прогресс по курсу: какой урок открыт и какие пройдены.
 *
 * TODO: сейчас этим состоянием владеют сами компоненты, каждый своей копией, а здесь заготовка.
 * Перенеси состояние сюда, чтобы список уроков и открытый урок показывали одно и то же.
 * Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class CourseProgressService {
  readonly lessons: readonly Lesson[] = LESSONS;

  readonly currentId = signal(LESSONS[0]?.id ?? 0).asReadonly();
  readonly completedIds = signal<readonly number[]>([]).asReadonly();

  readonly currentLesson = computed<Lesson | null>(() => null);
  readonly completedCount = computed(() => 0);
  readonly isLast = computed(() => false);

  isCompleted(id: number): boolean {
    return false;
  }

  select(id: number): void {}

  toggleComplete(id: number): void {}

  next(): void {}
}
