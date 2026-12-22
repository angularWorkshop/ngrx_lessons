# The adapter and normalized data

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move a shop admin's order list from a plain array to EntityState with createEntityAdapter: orders keyed by number, newest first, every change through adapter methods.

## Requirements

- `OrdersState` extends `EntityState<Order>` with `loading`; `ordersAdapter` uses the order `number` as the key and sorts newest `createdAt` first
- `Orders Loaded` replaces the list, `Order Received` adds or replaces one order, `Status Changed` updates only the status, `Order Archived` removes the order
- `selectAllOrders` and `selectOrdersTotal` come from the adapter's `getSelectors`; `selectPendingCount` counts pending orders
- `selectOrderByNumber(number)` reads the order from `entities` by key

## Files to edit

- `src/orders.adapter.ts`
- `src/orders.feature.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
