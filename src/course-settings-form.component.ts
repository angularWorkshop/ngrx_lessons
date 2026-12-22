import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CourseSettingsStore } from './course-settings-store';
import { LEVELS, sameSettings, type Level } from './course-settings';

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
      <button data-testid="save" type="submit" [disabled]="!store.dirty() || store.saving()">Save</button>
      <button data-testid="reset" type="button" [disabled]="!store.dirty()" (click)="store.reset()">Reset</button>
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
      const draft = this.store.draft();
      if (!sameSettings(this.form.getRawValue(), draft)) {
        this.form.setValue(draft, { emitEvent: false });
      }
    });

    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.store.update(this.form.getRawValue()));
  }
}
