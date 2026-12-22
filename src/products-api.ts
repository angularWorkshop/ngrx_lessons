import { Injectable } from '@angular/core';

export type Category = 'audio' | 'video' | 'accessories';

export interface Product {
  id: number;
  title: string;
  category: Category;
  price: number;
}

const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', category: 'audio', price: 129 },
  { id: 2, title: 'Bluetooth speaker', category: 'audio', price: 59 },
  { id: 3, title: 'Action camera', category: 'video', price: 249 },
  { id: 4, title: 'Ring light', category: 'video', price: 39 },
  { id: 5, title: 'USB-C hub', category: 'accessories', price: 45 },
  { id: 6, title: 'Laptop stand', category: 'accessories', price: 35 },
];

/**
 * Каталог товаров. Сервера в StackBlitz нет, поэтому список отдаётся отсюда с задержкой 400 мс, как по сети.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  getProducts(): Promise<Product[]> {
    return new Promise((resolve) => setTimeout(() => resolve(PRODUCTS.map((p) => ({ ...p }))), 400));
  }
}
