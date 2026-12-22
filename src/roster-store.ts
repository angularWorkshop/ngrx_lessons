import { Injectable, computed, signal } from '@angular/core';

import { STUDENTS, type SortKey, type Student } from './students';

/**
 * Стор списка студентов в админке курса.
 *
 * TODO: все производные данные считаются одним computed. Любой символ в поиске пересчитывает
 * и счётчики, и список групп, и каждый, кто их читает, просыпается зря. Пустой результат даёт
 * NaN в среднем, а поиск спотыкается о пробелы. Разбей производные данные так, чтобы каждое
 * зависело только от того, что ему нужно. Правила — в задании к уроку.
 */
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

  private readonly view = computed(() => {
    const students = this._students();
    const query = this._query().toLowerCase();
    const group = this._group();
    const sort = this._sort();
    const visible = students
      .filter((s) => (group === 'all' || s.group === group) && s.name.toLowerCase().includes(query))
      .sort((a, b) => (sort === 'progress' ? b.progress - a.progress : a.name.localeCompare(b.name)));
    const completed = students.filter((s) => s.progress === 100).length;
    const atRisk = students.filter((s) => s.progress < 30).length;
    return {
      visible,
      counts: { total: students.length, completed, atRisk, inProgress: students.length - completed - atRisk },
      groups: [...new Set(students.map((s) => s.group))].sort(),
      averageProgress: Math.round(visible.reduce((sum, s) => sum + s.progress, 0) / visible.length),
    };
  });

  readonly visible = computed(() => this.view().visible);
  readonly counts = computed(() => this.view().counts);
  readonly groups = computed(() => this.view().groups);
  readonly averageProgress = computed(() => this.view().averageProgress);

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
