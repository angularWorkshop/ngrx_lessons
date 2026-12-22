import { Injectable } from '@angular/core';
import { type Observable, map, timer } from 'rxjs';

export interface Product {
  id: number;
  title: string;
  price: number;
}

const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', price: 129 },
  { id: 2, title: 'Bluetooth speaker', price: 59 },
  { id: 3, title: 'Action camera', price: 249 },
  { id: 4, title: 'USB-C hub', price: 45 },
];

/**
 * API магазина. Сервера в StackBlitz нет, поэтому ответы собираются здесь же, с задержкой как у сети:
 * каталог — 400 мс, добавление в корзину — 300 мс. Оба метода возвращают Observable, как HttpClient.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  getProducts(): Observable<Product[]> {
    return timer(400).pipe(map(() => PRODUCTS.map((p) => ({ ...p }))));
  }

  addToCart(_productId: number): Observable<void> {
    return timer(300).pipe(map(() => undefined));
  }
}
