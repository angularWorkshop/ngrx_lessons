import { Injectable } from '@angular/core';
import { Observable, map, timer } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
}

const USERS: User[] = [
  { id: 1, name: 'Anna Petrova', email: 'anna@example.com' },
  { id: 2, name: 'Anton Lebedev', email: 'anton@example.com' },
  { id: 3, name: 'Boris Kim', email: 'boris@example.com' },
  { id: 4, name: 'Maria Ivanova', email: 'maria@example.com' },
  { id: 5, name: 'Dmitry Anisimov', email: 'dmitry@example.com' },
];

/**
 * Поиск пользователей в админке. Сервера в StackBlitz нет, ответ собирается здесь же через 400 мс.
 * Отписка от Observable отменяет запрос: таймер останавливается, ответа не будет.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class UsersApi {
  search(query: string): Observable<User[]> {
    const q = query.toLowerCase();
    return timer(400).pipe(map(() => USERS.filter((u) => u.name.toLowerCase().includes(q) || u.email.includes(q))));
  }
}
