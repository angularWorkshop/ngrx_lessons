# Cart: private state, read-only signals and methods outside

Lesson branch for the EduTec course "Angular State Management".

## Goal

Turn an open cart signal that components write to directly into a service store: private writable signals, read-only signals outside, and methods that keep the cart rules (one line per product, quantity within the stock).

## Requirements

- `CartStore` keeps its writable signals private and exposes `lines`, `error` and `count` as read-only signals
- `add(product)` adds one line per product and increases its quantity, but never above `product.stock`; at the limit it sets the error `Only N left in stock`
- `setQuantity(id, quantity)` rounds down, caps at the stock with the same error, removes the line at 0 or below and ignores `NaN`
- `remove(id)` and `clear()` empty the line or the cart and clear the error; a successful change clears the error
- `ProductListComponent` and `CartPanelComponent` only read the store and call its methods; the Add button is disabled at the stock limit and the quantity input always shows the stored quantity

## Files to edit

- `src/cart-store.ts`
- `src/product-list.component.ts`
- `src/cart-panel.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
