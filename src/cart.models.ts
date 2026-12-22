export interface Product {
  id: number;
  title: string;
  price: number;
}

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  quantity: number;
}

/**
 * Товары на витрине. Сервера в задании нет, поэтому список лежит здесь.
 *
 * Этот файл менять не нужно.
 */
export const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', price: 120 },
  { id: 2, title: 'USB-C hub', price: 45 },
  { id: 3, title: 'Laptop stand', price: 35 },
];
