import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { SectionEditorService } from './section-editor.service';

/**
 * Страница редактора раздела.
 *
 * TODO: проверь и этот файл: всё ли, что меняет пользователь, проходит через сервис.
 */
@Component({
  selector: 'app-section-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p data-testid="published">{{ editor.publishedCount() }} of {{ editor.lessons().length }} published</p>
    <ol>
      @for (lesson of editor.lessons(); track lesson.id) {
        <li data-testid="lesson">
          <input data-testid="title" [value]="lesson.title" (change)="rename(lesson.id, $event)" />
          <button data-testid="publish" (click)="editor.togglePublished(lesson.id)">
            {{ lesson.published ? 'Unpublish' : 'Publish' }}
          </button>
          <button data-testid="up" (click)="editor.moveUp(lesson.id)">Up</button>
        </li>
      }
    </ol>
    <button data-testid="undo" [disabled]="!editor.canUndo()" (click)="editor.undo()">Undo</button>
  `,
})
export class SectionEditorComponent {
  protected readonly editor = inject(SectionEditorService);

  protected rename(id: number, event: Event): void {
    const lesson = this.editor.lessons().find((item) => item.id === id);
    if (lesson) lesson.title = (event.target as HTMLInputElement).value;
  }
}
