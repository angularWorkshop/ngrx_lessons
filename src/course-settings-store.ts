import { Injectable, computed, inject, signal } from '@angular/core';

import { CourseSettingsApi } from './course-settings-api';
import { EMPTY_SETTINGS, sameSettings, type CourseSettings } from './course-settings';

@Injectable({ providedIn: 'root' })
export class CourseSettingsStore {
  private readonly api = inject(CourseSettingsApi);

  private readonly courseId = signal<string | null>(null);
  private readonly _saved = signal<CourseSettings>(EMPTY_SETTINGS);
  private readonly _draft = signal<CourseSettings>(EMPTY_SETTINGS);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);

  readonly saved = this._saved.asReadonly();
  readonly draft = this._draft.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly dirty = computed(() => !sameSettings(this._draft(), this._saved()));

  async load(courseId: string): Promise<void> {
    this.courseId.set(courseId);
    this._loading.set(true);
    try {
      const settings = await this.api.load(courseId);
      this._saved.set(settings);
      this._draft.set(settings);
    } finally {
      this._loading.set(false);
    }
  }

  update(settings: CourseSettings): void {
    if (sameSettings(settings, this._draft())) return;
    this._draft.set({ ...settings });
  }

  reset(): void {
    this._draft.set(this._saved());
  }

  async save(): Promise<void> {
    const courseId = this.courseId();
    if (!courseId || this._saving()) return;
    const sent = this._draft();
    this._saving.set(true);
    try {
      const stored = await this.api.save(courseId, sent);
      this._saved.set(stored);
      if (sameSettings(this._draft(), sent)) this._draft.set(stored);
    } finally {
      this._saving.set(false);
    }
  }
}
