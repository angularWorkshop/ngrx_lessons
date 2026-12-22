import { inject } from '@angular/core';
import { patchState, signalStore, type, withComputed, withMethods } from '@ngrx/signals';
import { addEntity, entityConfig, removeEntities, removeEntity, setAllEntities, updateEntity, withEntities } from '@ngrx/signals/entities';

import { CourseApi, type Lesson, type Section } from './course-api';

export const sectionConfig = entityConfig({ entity: type<Section>(), collection: 'section' });
export const lessonConfig = entityConfig({ entity: type<Lesson>(), collection: 'lesson' });

export interface OutlineSection extends Section {
  lessons: Lesson[];
}

const nextId = (ids: (string | number)[]) => Math.max(0, ...ids.map(Number)) + 1;

export const CourseEditorStore = signalStore(
  { providedIn: 'root' },
  withEntities(sectionConfig),
  withEntities(lessonConfig),
  withComputed(({ sectionEntities, lessonEntities }) => ({
    outline: (): OutlineSection[] =>
      sectionEntities().map((section) => ({
        ...section,
        lessons: lessonEntities().filter((lesson) => lesson.sectionId === section.id),
      })),
  })),
  withMethods((store, api = inject(CourseApi)) => ({
    async load(courseId: number): Promise<void> {
      const { sections, lessons } = await api.loadOutline(courseId);
      patchState(store, setAllEntities(sections, sectionConfig), setAllEntities(lessons, lessonConfig));
    },
    addSection(title: string): void {
      const section: Section = { id: nextId(store.sectionIds()), title };
      patchState(store, addEntity(section, sectionConfig));
    },
    addLesson(sectionId: number, title: string): void {
      if (!store.sectionEntityMap()[sectionId]) return;
      const lesson: Lesson = { id: nextId(store.lessonIds()), sectionId, title };
      patchState(store, addEntity(lesson, lessonConfig));
    },
    renameLesson(id: number, title: string): void {
      patchState(store, updateEntity({ id, changes: { title } }, lessonConfig));
    },
    moveLesson(id: number, sectionId: number): void {
      if (!store.sectionEntityMap()[sectionId]) return;
      patchState(store, updateEntity({ id, changes: { sectionId } }, lessonConfig));
    },
    removeSection(id: number): void {
      patchState(
        store,
        removeEntity(id, sectionConfig),
        removeEntities((lesson: Lesson) => lesson.sectionId === id, lessonConfig),
      );
    },
  })),
);
