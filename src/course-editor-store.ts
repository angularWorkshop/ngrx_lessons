import { inject } from '@angular/core';
import { signalStore, type, withComputed, withMethods } from '@ngrx/signals';
import { entityConfig, withEntities } from '@ngrx/signals/entities';

import { CourseApi, type Lesson, type Section } from './course-api';

export const sectionConfig = entityConfig({ entity: type<Section>(), collection: 'section' });
export const lessonConfig = entityConfig({ entity: type<Lesson>(), collection: 'lesson' });

export interface OutlineSection extends Section {
  lessons: Lesson[];
}

/**
 * Стор редактора структуры курса: разделы и уроки — две коллекции сущностей в одном сторе.
 *
 * TODO: коллекции объявлены, outline и методы пока заглушки. Каждое изменение должно попадать
 * в свою коллекцию. Правила — в задании к уроку.
 */
export const CourseEditorStore = signalStore(
  { providedIn: 'root' },
  withEntities(sectionConfig),
  withEntities(lessonConfig),
  withComputed(() => ({
    outline: (): OutlineSection[] => [],
  })),
  withMethods((store, api = inject(CourseApi)) => ({
    async load(courseId: number): Promise<void> {},
    addSection(title: string): void {},
    addLesson(sectionId: number, title: string): void {},
    renameLesson(id: number, title: string): void {},
    moveLesson(id: number, sectionId: number): void {},
    removeSection(id: number): void {},
  })),
);
