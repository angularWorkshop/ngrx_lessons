# Moving a service store to SignalStore

Lesson branch for the EduTec course "Angular State Management".

## Goal

Rewrite a signal-based cart service as an NgRx SignalStore with the same public API and switch the cart page to it.

## Requirements

- `CartStore` is a `signalStore` provided in root; its state is exactly `{ items, promoCode, promoError }`
- `count`, `subtotal`, `discount` and `total` are computed from the state with `withComputed`, not stored
- `add`, `setSeats`, `remove`, `applyPromo` and `clear` update the state with `patchState` and never mutate the old arrays
- `applyPromo` trims and uppercases the code; an unknown code sets `promoError` to `Unknown promo code: <CODE>` and keeps the previous code
- `CartPageComponent` reads the same `CartStore` instance as the rest of the app

## Files to edit

- `src/cart-store.ts`
- `src/cart-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
