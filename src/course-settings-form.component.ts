import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CourseSettingsStore } from './course-settings-store';
import { LEVELS, type Level } from './course-settings';

/**
 * Форма настроек курса.
 *
 * TODO: форма и стор обновляют друг друга по кругу: черновик из стора записывается в форму,
 * форма сообщает об изменении и снова пишет в стор. Сделай так, чтобы в стор уходили только
 * правки пользователя, а в форму — только то, что пришло извне: загрузка, сброс, ответ сервера.
 * Правила — в задании к уроку.
 */
@Component({
  selector: 'app-course-settings-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="store.save()">
      <input data-testid="title" aria-label="Title" formControlName="title" />
      <input data-testid="price" aria-label="Price" type="number" formControlName="price" />
      <select data-testid="level" aria-label="Level" formControlName="level">
        @for (level of levels; track level) {
          <option [value]="level">{{ level }}</option>
        }
      </select>
      <button data-testid="save" type="submit">Save</button>
      <button data-testid="reset" type="button" (click)="store.reset()">Reset</button>
    </form>
    @if (store.dirty()) {
      <p data-testid="dirty">Unsaved changes</p>
    }
  `,
})
export class CourseSettingsFormComponent {
  protected readonly store = inject(CourseSettingsStore);
  protected readonly levels = LEVELS;

  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    price: new FormControl(0, { nonNullable: true }),
    level: new FormControl<Level>('beginner', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      this.form.setValue(this.store.draft());
    });

    this.form.valueChanges.subscribe(() => this.store.update(this.form.getRawValue()));
  }
}
