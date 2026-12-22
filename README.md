# Paging and sorting with a working Back button

Lesson branch for the EduTec course "Angular State Management".

## Goal

Keep the page, the sort column, the direction and the search of a payments table in the URL so that Back returns the previous page and sort, while typing in the search does not fill the history.

## Requirements

- `page` is a positive whole number from the URL, otherwise 1, and never more than `pageCount`; `sort` is `date` or `amount`, `dir` is `asc` or `desc`
- `goToPage` and `sortBy` add a history entry; `sortBy` resets the page in the same navigation and toggles the direction on the current column
- `search` replaces the current history entry and resets the page
- default values (`page=1`, `sort=date`, `dir=desc`, an empty search) are not written to the URL; other params stay
- `PaymentsPageComponent` shows ` ↑` / ` ↓` on the sorted column, `Page <n> of <total>`, and disables Prev on the first page and Next on the last

## Files to edit

- `src/payments-table.ts`
- `src/payments-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
