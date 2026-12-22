# An action returns an Observable: statuses and errors

Lesson branch for the EduTec course "Angular State Management".

## Goal

Make NGXS action handlers asynchronous: the handler returns the API Observable, the load status and error live in the state, and the component learns how an action ended from the result of dispatch.

## Requirements

- `LoadCatalog` sets `status` to `loading`, then `loaded` with the products or `error` with the message; the products of the last load stay
- the `LoadCatalog` handler returns the request, so `dispatch` completes when the response arrives; a load error goes into the state, not to the caller
- `AddToCart` adds the product to `cart` only after the API confirms, reads the cart after the response, and passes an API error to the caller
- `CatalogPageComponent` shows `Loading…`, `Failed to load: <message>` with a `Retry` button, disables `Add to cart` while the request runs and shows `Added to cart` or `Could not add: <message>`

## Files to edit

- `src/catalog.state.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
