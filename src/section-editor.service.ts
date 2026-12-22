import { Injectable, computed, signal } from '@angular/core';

import { createDraftLessons, type DraftLesson } from './section-draft';

@Injectable({ providedIn: 'root' })
export class SectionEditorService {
  private readonly _lessons = signal<DraftLesson[]>(createDraftLessons());
  private readonly history = signal<DraftLesson[][]>([]);

  readonly lessons = this._lessons.asReadonly();
  readonly publishedCount = computed(() => this._lessons().filter((lesson) => lesson.published).length);
  readonly byTitle = computed(() => [...this._lessons()].sort((a, b) => a.title.localeCompare(b.title)));
  readonly canUndo = computed(() => this.history().length > 0);

  add(title: string): void {
    const text = title.trim();
    if (!text) return;
    const lessons = this._lessons();
    const id = Math.max(0, ...lessons.map((lesson) => lesson.id)) + 1;
    this.commit([...lessons, { id, title: text, published: false }]);
  }

  rename(id: number, title: string): void {
    this.commit(this._lessons().map((lesson) => (lesson.id === id ? { ...lesson, title } : lesson)));
  }

  togglePublished(id: number): void {
    this.commit(this._lessons().map((lesson) => (lesson.id === id ? { ...lesson, published: !lesson.published } : lesson)));
  }

  moveUp(id: number): void {
    const lessons = this._lessons();
    const index = lessons.findIndex((lesson) => lesson.id === id);
    const current = lessons[index];
    const previous = lessons[index - 1];
    if (!current || !previous) return;
    this.commit(lessons.map((lesson, i) => (i === index - 1 ? current : i === index ? previous : lesson)));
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
