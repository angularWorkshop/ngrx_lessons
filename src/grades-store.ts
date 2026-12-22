import { Injectable, computed, inject, signal } from '@angular/core';

import { GradesApi, type Grade } from './grades-api';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

interface GradesState {
  studentId: number | null;
  status: LoadStatus;
  grades: Grade[];
  error: string | null;
}

/**
 * Стор оценок выбранного студента. Он уже работает правильно: в этом уроке
 * его не меняют, а покрывают проверками. Правила поведения — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class GradesStore {
  private readonly api = inject(GradesApi);

  private readonly state = signal<GradesState>({ studentId: null, status: 'idle', grades: [], error: null });
  private requestId = 0;

  readonly studentId = computed(() => this.state().studentId);
  readonly status = computed(() => this.state().status);
  readonly grades = computed(() => this.state().grades);
  readonly error = computed(() => this.state().error);

  readonly average = computed(() => {
    const grades = this.grades();
    if (grades.length === 0) return null;
    return Math.round(grades.reduce((sum, g) => sum + g.score, 0) / grades.length);
  });

  select(studentId: number): Promise<void> {
    this.state.set({ studentId, status: 'loading', grades: [], error: null });
    return this.fetch(studentId);
  }

  retry(): Promise<void> {
    const { studentId, status } = this.state();
    if (studentId === null || status !== 'error') return Promise.resolve();
    this.state.update((s) => ({ ...s, status: 'loading', error: null }));
    return this.fetch(studentId);
  }

  private async fetch(studentId: number): Promise<void> {
    const id = ++this.requestId;
    try {
      const grades = await this.api.forStudent(studentId);
      if (id !== this.requestId) return;
      this.state.update((s) => ({ ...s, status: 'success', grades }));
    } catch (error) {
      if (id !== this.requestId) return;
      const message = error instanceof Error ? error.message : String(error);
      this.state.update((s) => ({ ...s, status: 'error', error: message }));
    }
  }
}
