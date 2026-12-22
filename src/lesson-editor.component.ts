import { Component, Input, inject } from '@angular/core';

import { LessonDraft } from './lesson-draft';
import type { LessonText } from './lesson-text';
import type { HasUnsavedChanges } from './unsaved-changes.guard';

/**
 * Редактор урока. Урок приходит из резолвера маршрута во вход lesson.
 *
 * TODO: компонент не сообщает guard'у о несохранённых изменениях и не мешает закрыть вкладку.
 * Добавь это, пометку «Unsaved changes» и выключи кнопки, когда менять нечего. Тексты — в задании.
 */
@Component({
  selector: 'app-lesson-editor',
  providers: [LessonDraft],
  template: `
    <input
      aria-label="Title"
      [value]="store.draft().title"
      (input)="store.edit({ title: $any($event.target).value })"
    />
    <textarea aria-label="Body" [value]="store.draft().body" (input)="store.edit({ body: $any($event.target).value })"></textarea>
    @if (store.saveError(); as error) {
      <p data-testid="save-error">Could not save: {{ error }}</p>
    }
    <button type="button" data-testid="save" (click)="store.save()">Save</button>
    <button type="button" data-testid="discard" (click)="store.discard()">Discard</button>
  `,
})
export class LessonEditorComponent implements HasUnsavedChanges {
  protected readonly store = inject(LessonDraft);

  @Input()
  set lesson(value: LessonText | undefined) {
    if (value) this.store.load(value);
  }

  hasUnsavedChanges(): boolean {
    return false;
  }
}
