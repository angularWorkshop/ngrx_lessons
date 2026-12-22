import { Injectable } from '@angular/core';

export interface Author {
  id: number;
  name: string;
}

const AUTHORS: Author[] = [
  { id: 10, name: 'Irina Volkova' },
  { id: 20, name: 'Pavel Orlov' },
];

/**
 * Авторы курсов. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети: 500 мс.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class AuthorsApi {
  author(id: number): Promise<Author> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const found = AUTHORS.find((author) => author.id === id);
        if (found) resolve({ ...found });
        else reject(new Error(`Author ${id} not found`));
      }, 500);
    });
  }
}
