# A facade over the store

Lesson branch for the EduTec course "Angular State Management".

## Goal

Put an OrdersFacade between the order screens and the NgRx Store, so that the components know only the facade's signals and methods and can be tested with a fake facade without any Store.

## Requirements

- `OrdersFacade` (`providedIn: 'root'`) gives out read-only signals `orders`, `filter`, `loading`, `error`, `selected`, `cancelling`, `canCancel` taken from the `ordersFeature` selectors
- `open()`, `setFilter(filter)`, `select(id)` and `cancel(id)` each dispatch exactly one `[Orders Page]` action
- `OrdersPageComponent` and `OrderDetailsComponent` inject only `OrdersFacade`: no `Store`, no actions, no selectors
- `OrdersPageComponent` calls `open()` once on start, shows `Loading…`, the error text, the order rows and the filter buttons
- `OrderDetailsComponent` shows the selected order, `Cancelling…` and the `Cancel order` button exactly when the facade says so

## Files to edit

- `src/orders.facade.ts`
- `src/orders-page.component.ts`
- `src/order-details.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
