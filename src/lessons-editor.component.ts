import { Component, inject } from '@angular/core';

import { LessonsStore } from './lessons-store';

@Component({
  selector: 'app-lessons-editor',
  template: `
    @if (store.saveError(); as error) {
      <p data-testid="save-error">Could not save: {{ error }}</p>
    }
    <ul>
      @for (lesson of store.lessons(); track lesson.id) {
        <li [attr.data-testid]="'lesson-' + lesson.id">
          <input
            [attr.aria-label]="'Title of lesson ' + lesson.id"
            [value]="lesson.title"
            (change)="store.rename(lesson.id, $any($event.target).value)"
          />
          <span data-testid="title">{{ lesson.title }}</span>
          @if (store.isSaving(lesson.id)) {
            <span data-testid="saving">Saving…</span>
          }
        </li>
      }
    </ul>
  `,
})
export class LessonsEditorComponent {
  protected readonly store = inject(LessonsStore);
}
