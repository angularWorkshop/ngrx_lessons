# A catalog feature: actions with createActionGroup

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build the catalog feature of an NgRx Store: two action groups made with createActionGroup, a reducer that handles them without mutating state, and a selector that filters products by the selected category.

## Requirements

- `CatalogPageActions` (source `Catalog Page`): `opened()` and `categorySelected({ category })`; `CatalogApiActions` (source `Catalog API`): `productsLoaded({ products })` and `productsLoadFailed({ error })`
- `catalogFeature` is created with `createFeature` under the name `catalog` and starts from `initialCatalogState`
- `Opened` sets status `loading` and clears the error; `Products Loaded` replaces the products and sets status `loaded`; `Products Load Failed` sets status `error` and the error text and keeps the products
- `Category Selected` stores the category; `selectVisibleProducts` returns the products of that category, or all of them for `all`
- the reducer never mutates the previous state and returns the same object for actions of other features

## Files to edit

- `src/catalog.actions.ts`
- `src/catalog.feature.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
