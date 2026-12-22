import { Injectable, inject, signal } from '@angular/core';

import { AuthorsApi, type Author } from './authors-api';

/**
 * Стор авторов курсов: каждая карточка курса просит у него своего автора.
 *
 * TODO: на странице три карточки и два автора, а запросов уходит три. Склей одинаковые
 * запросы через InFlightRequests из ./in-flight, не запрашивай уже загруженных авторов,
 * не теряй авторов, когда ответы приходят в другом порядке, и записывай ошибки в errors.
 */
@Injectable({ providedIn: 'root' })
export class AuthorStore {
  private readonly api = inject(AuthorsApi);

  private readonly _authors = signal<Record<number, Author>>({});
  private readonly _errors = signal<Record<number, string>>({});

  readonly authors = this._authors.asReadonly();
  readonly errors = this._errors.asReadonly();

  async load(id: number): Promise<void> {
    const authors = this._authors();
    const author = await this.api.author(id);
    this._authors.set({ ...authors, [id]: author });
  }
}
