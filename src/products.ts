export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}

export interface CartLine {
  productId: number;
  title: string;
  quantity: number;
}

/**
 * Витрина магазина: сколько каждого товара есть на складе. Этот файл менять не нужно.
 */
export const PRODUCTS: readonly Product[] = [
  { id: 1, title: 'USB-C cable', price: 9, stock: 5 },
  { id: 2, title: 'Laptop stand', price: 35, stock: 2 },
  { id: 3, title: 'Webcam', price: 59, stock: 1 },
];
