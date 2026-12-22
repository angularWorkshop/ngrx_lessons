# Find and fix: mutations in a reducer and extra actions

Lesson branch for the EduTec course "Angular State Management".

## Goal

Fix a shopping cart built on NgRx Store: the reducer mutates the previous state, the total is stored in the state and kept up to date by an extra action, and one click sends several actions.

## Requirements

- every handler of the `cart` reducer returns new objects and never changes the state it receives; unchanged items keep their references
- `Quantity Changed` with a quantity of 0 or less removes the item
- the cart state is `{ items }` only; `selectTotal` and `selectCount` are computed by selectors from the items
- each click in `CartPageComponent` dispatches exactly one action: `Item Added`, `Quantity Changed`, `Item Removed` or `Cleared`
- the page shows `<title> × <quantity>` for each item (`data-testid="cart-item"`) and `Total: <sum>` (`data-testid="total"`)

## Files to edit

- `src/cart.actions.ts`
- `src/cart.feature.ts`
- `src/cart-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
