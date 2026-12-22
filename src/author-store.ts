import { Injectable, inject, signal } from '@angular/core';

import { AuthorsApi, type Author } from './authors-api';
import { InFlightRequests } from './in-flight';

function without<T>(record: Record<number, T>, id: number): Record<number, T> {
  const copy = { ...record };
  delete copy[id];
  return copy;
}

@Injectable({ providedIn: 'root' })
export class AuthorStore {
  private readonly api = inject(AuthorsApi);
  private readonly inFlight = new InFlightRequests<number, Author>();

  private readonly _authors = signal<Record<number, Author>>({});
  private readonly _errors = signal<Record<number, string>>({});

  readonly authors = this._authors.asReadonly();
  readonly errors = this._errors.asReadonly();

  async load(id: number): Promise<void> {
    if (this._authors()[id]) return;
    this._errors.update((errors) => without(errors, id));
    try {
      const author = await this.inFlight.run(id, () => this.api.author(id));
      this._authors.update((authors) => ({ ...authors, [id]: author }));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this._errors.update((errors) => ({ ...errors, [id]: message }));
    }
  }
}
