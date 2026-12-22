import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import type { Product } from './catalog.models';

const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', category: 'audio', price: 120 },
  { id: 2, title: 'Laptop 14"', category: 'laptops', price: 1400 },
  { id: 3, title: 'Desk speaker', category: 'audio', price: 80 },
  { id: 4, title: 'Laptop stand', category: 'accessories', price: 35 },
];

/**
 * API каталога. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * В тестах вместо него ненастоящий API, которому тест сам говорит, когда и чем ответить.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CatalogApi {
  loadProducts(): Observable<Product[]> {
    return of(PRODUCTS).pipe(delay(600));
  }
}
