import { Injectable, computed, signal } from '@angular/core';

import { createDraftLessons, type DraftLesson } from './section-draft';

/**
 * Редактор раздела курса: уроки, публикация, порядок и отмена последнего действия.
 *
 * TODO: на вид всё работает, но экран и «Undo» местами врут: новый урок не появляется,
 * счётчик опубликованных отстаёт, отмена возвращает уже изменённые данные, порядок уроков
 * меняется сам. Найди, где старое значение меняется на месте вместо создания нового.
 */
@Injectable({ providedIn: 'root' })
export class SectionEditorService {
  private readonly _lessons = signal<DraftLesson[]>(createDraftLessons());
  private readonly history = signal<DraftLesson[][]>([]);

  readonly lessons = this._lessons.asReadonly();
  readonly publishedCount = computed(() => this._lessons().filter((lesson) => lesson.published).length);
  readonly byTitle = computed(() => this._lessons().sort((a, b) => a.title.localeCompare(b.title)));
  readonly canUndo = computed(() => this.history().length > 0);

  add(title: string): void {
    const text = title.trim();
    if (!text) return;
    const lessons = this._lessons();
    const id = Math.max(0, ...lessons.map((lesson) => lesson.id)) + 1;
    this.history.update((history) => [...history, [...lessons]]);
    lessons.push({ id, title: text, published: false });
    this._lessons.set(lessons);
  }

  rename(id: number, title: string): void {
    this.commit(
      this._lessons().map((lesson) => {
        if (lesson.id === id) lesson.title = title;
        return lesson;
      }),
    );
  }

  togglePublished(id: number): void {
    this.history.update((history) => [...history, this._lessons().map((lesson) => ({ ...lesson }))]);
    this._lessons.update((lessons) => {
      const lesson = lessons.find((item) => item.id === id);
      if (lesson) lesson.published = !lesson.published;
      return lessons;
    });
  }

  moveUp(id: number): void {
    const lessons = this._lessons();
    const index = lessons.findIndex((lesson) => lesson.id === id);
    if (index <= 0) return;
    const [lesson] = lessons.splice(index, 1);
    if (lesson) lessons.splice(index - 1, 0, lesson);
    this.commit([...lessons]);
  }

  remove(id: number): void {
    this.commit(this._lessons().filter((lesson) => lesson.id !== id));
  }

  undo(): void {
    const history = this.history();
    const previous = history.at(-1);
    if (!previous) return;
    this.history.set(history.slice(0, -1));
    this._lessons.set(previous);
  }

  private commit(next: DraftLesson[]): void {
    this.history.update((history) => [...history, this._lessons()]);
    this._lessons.set(next);
  }
}
