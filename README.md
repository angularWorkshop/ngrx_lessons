# Loading through an effect

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move product loading from the catalog page component into a functional NgRx effect: the page only dispatches Opened, the effect calls the API and turns the response or the error into API actions and survives errors.

## Requirements

- `loadProducts` is a functional effect (`createEffect(..., { functional: true })`) that reacts only to `[Catalog Page] Opened` and calls `CatalogApi.loadProducts()` once per action
- a response becomes `[Catalog API] Products Loaded`, an error becomes `[Catalog API] Products Load Failed` with `error.message`
- after an error the effect keeps working: the next `Opened` loads again
- `CatalogPageComponent` dispatches only `[Catalog Page] Opened` on creation and on `Retry` and does not call the API
- the page shows `Loading…` (`data-testid="loading"`), `Failed to load: <message>` (`data-testid="error"`) with a `Retry` button, and `<title> · <price>` per product

## Files to edit

- `src/catalog.effects.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
