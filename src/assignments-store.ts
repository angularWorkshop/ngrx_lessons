import { Injectable, computed, inject, signal } from '@angular/core';

import { AssignmentsApi, type Assignment } from './assignments-api';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * Стор домашних заданий.
 *
 * TODO: три отдельных флага расходятся между собой. После ошибки «Loading…» висит вечно,
 * ошибка не уходит после удачного повтора, список пропадает на время обновления, а второй
 * load() во время загрузки шлёт второй запрос. Сделай так, чтобы состояние загрузки
 * не могло «залипнуть». Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class AssignmentsStore {
  private readonly api = inject(AssignmentsApi);

  private readonly _items = signal<Assignment[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly items = this._items.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isLoading = this._loading.asReadonly();

  readonly status = computed<LoadStatus>(() => {
    if (this._loading()) return 'loading';
    if (this._error()) return 'error';
    return this._items().length ? 'success' : 'idle';
  });
  readonly isRefreshing = computed(() => false);
  readonly isEmpty = computed(() => !this._loading() && this._items().length === 0);

  async load(): Promise<void> {
    this._loading.set(true);
    this._items.set([]);
    try {
      const items = await this.api.list();
      this._items.set(items);
      this._loading.set(false);
    } catch (error) {
      this._error.set(error instanceof Error ? error.message : String(error));
    }
  }
}
