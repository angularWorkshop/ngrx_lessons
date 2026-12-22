import type { Order } from './orders.models';

/**
 * Состояние списка заказов.
 *
 * TODO: заказы лежат массивом, и каждое изменение ищет заказ по номеру через весь массив,
 * а сортировка по дате пересчитывается при каждом чтении. Переведи состояние на EntityState<Order>
 * и создай ordersAdapter через createEntityAdapter: ключ заказа — его номер, порядок — новые сверху.
 * Начальное состояние возьми у адаптера, поле loading оставь.
 */
export interface OrdersState {
  orders: Order[];
  loading: boolean;
}

export const initialOrdersState: OrdersState = { orders: [], loading: false };
