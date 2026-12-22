# A pagination feature used in two stores

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write a withPagination feature that requires a computed total from the store and adds page state, page computations and navigation methods, then use it in a course catalog and a payments store.

## Requirements

- `withPagination(pageSize)` requires `{ props: type<{ total: Signal<number> }>() }`, adds `page` and `pageSize`, computed `pageCount` (at least 1), `currentPage`, `pageStart`, `hasPrevious`, `hasNext`
- `goToPage`, `nextPage`, `previousPage` keep the page between 1 and `pageCount`; `setPageSize` returns to page 1; `currentPage` follows the last page when the list shrinks
- `CoursesCatalogStore` shows 3 courses per page and returns to page 1 on a new search (`resetPage()`)
- `PaymentsStore` shows 5 payments per page with its own page, and `add` opens the last page
- `CatalogPageComponent` has Previous / Next buttons disabled at the ends and `Page N of M`

## Files to edit

- `src/pagination.feature.ts`
- `src/courses-catalog-store.ts`
- `src/payments-store.ts`
- `src/catalog-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
