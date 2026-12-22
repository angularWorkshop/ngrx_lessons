# The same catalog feature on NGXS

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build a product catalog on NGXS: action classes, a `@State` with `@Action` handlers and `@Selector` methods, and a page that reads the state through `select()` and dispatches actions.

## Requirements

- every action in `src/catalog.actions.ts` has its own `type` in the `[Catalog] …` format
- `CatalogState` (state name `catalog`) handles `LoadCatalog`, `CatalogLoaded`, `CatalogLoadFailed`, `SelectCategory` and `SelectProduct` and never mutates the previous state
- `CatalogState.visibleProducts` filters by the selected category, `CatalogState.selectedProduct` returns the selected product or `null`
- `SelectCategory` keeps the selected product only if it belongs to the new category
- `CatalogPageComponent` loads the catalog once on start, shows `Loading…` and `Failed to load: <message>`, filters by category buttons and opens product details on click

## Files to edit

- `src/catalog.actions.ts`
- `src/catalog.state.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
