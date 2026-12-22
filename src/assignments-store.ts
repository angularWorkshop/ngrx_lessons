import { Injectable, computed, inject, signal } from '@angular/core';

import { AssignmentsApi, type Assignment } from './assignments-api';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

interface AssignmentsState {
  status: LoadStatus;
  items: Assignment[];
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class AssignmentsStore {
  private readonly api = inject(AssignmentsApi);

  private readonly state = signal<AssignmentsState>({ status: 'idle', items: [], error: null });
  private pending: Promise<void> | null = null;

  readonly status = computed(() => this.state().status);
  readonly items = computed(() => this.state().items);
  readonly error = computed(() => this.state().error);

  readonly isLoading = computed(() => this.status() === 'loading');
  readonly isRefreshing = computed(() => this.isLoading() && this.items().length > 0);
  readonly isEmpty = computed(() => this.status() === 'success' && this.items().length === 0);

  load(): Promise<void> {
    if (this.pending) return this.pending;
    this.state.update((s) => ({ ...s, status: 'loading', error: null }));
    this.pending = this.request();
    return this.pending;
  }

  private async request(): Promise<void> {
    try {
      const items = await this.api.list();
      this.state.set({ status: 'success', items, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.state.update((s) => ({ ...s, status: 'error', error: message }));
    } finally {
      this.pending = null;
    }
  }
}
