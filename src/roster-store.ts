import { Injectable, computed, signal } from '@angular/core';

import { STUDENTS, type SortKey, type Student } from './students';

@Injectable({ providedIn: 'root' })
export class RosterStore {
  private readonly _students = signal<readonly Student[]>(STUDENTS);
  private readonly _query = signal('');
  private readonly _group = signal('all');
  private readonly _sort = signal<SortKey>('name');

  readonly students = this._students.asReadonly();
  readonly query = this._query.asReadonly();
  readonly group = this._group.asReadonly();
  readonly sort = this._sort.asReadonly();

  readonly groups = computed(() => [...new Set(this._students().map((s) => s.group))].sort());

  readonly counts = computed(() => {
    const students = this._students();
    const completed = students.filter((s) => s.progress === 100).length;
    const atRisk = students.filter((s) => s.progress < 30).length;
    return { total: students.length, completed, atRisk, inProgress: students.length - completed - atRisk };
  });

  private readonly search = computed(() => this._query().trim().toLowerCase());

  readonly visible = computed(() => {
    const search = this.search();
    const group = this._group();
    const sort = this._sort();
    return this._students()
      .filter((s) => (group === 'all' || s.group === group) && s.name.toLowerCase().includes(search))
      .sort((a, b) => (sort === 'progress' ? b.progress - a.progress : 0) || a.name.localeCompare(b.name));
  });

  readonly averageProgress = computed(() => {
    const visible = this.visible();
    if (!visible.length) return 0;
    return Math.round(visible.reduce((sum, s) => sum + s.progress, 0) / visible.length);
  });

  setQuery(query: string): void {
    this._query.set(query);
  }

  setGroup(group: string): void {
    this._group.set(group);
  }

  setSort(sort: SortKey): void {
    this._sort.set(sort);
  }

  setProgress(id: number, progress: number): void {
    const value = Math.min(100, Math.max(0, Math.round(progress)));
    this._students.update((students) => students.map((s) => (s.id === id ? { ...s, progress: value } : s)));
  }
}
