import { Injectable } from '@angular/core';

export interface Product {
  id: number;
  title: string;
}

const CATALOG: Product[] = [
  { id: 1, title: 'Cable organizer' },
  { id: 2, title: 'Camera stand' },
  { id: 3, title: 'Charger 65W' },
  { id: 4, title: 'USB-C cable' },
  { id: 5, title: 'Mechanical keyboard' },
  { id: 6, title: 'Wireless mouse' },
  { id: 7, title: 'Monitor 27"' },
];

/**
 * Поиск товаров. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * Короткий запрос отвечает дольше длинного: «c» ищется 900 мс, «cab» — 600 мс, «cable» — 300 мс.
 * Так на экране видно, как ответ старого запроса приходит позже нового.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  search(query: string, signal: AbortSignal): Promise<Product[]> {
    const delay = Math.max(150, 1050 - query.length * 150);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const q = query.toLowerCase();
        resolve(CATALOG.filter((p) => p.title.toLowerCase().includes(q)));
      }, delay);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  }
}
