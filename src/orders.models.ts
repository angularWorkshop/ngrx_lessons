export type OrderStatus = 'new' | 'paid' | 'shipped' | 'cancelled';

export type OrderFilter = OrderStatus | 'all';

export interface Order {
  id: number;
  customer: string;
  total: number;
  status: OrderStatus;
}
