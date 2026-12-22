export type OrderStatus = 'pending' | 'paid' | 'shipped';

/**
 * Заказ в админке магазина. Ключ заказа — номер вида «A-103», поля id нет.
 * createdAt — дата и время в формате ISO, строки сравниваются как даты.
 *
 * Этот файл менять не нужно.
 */
export interface Order {
  number: string;
  customer: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
}
