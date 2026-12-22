# Derived store data: totals, filters, counters

Lesson branch for the EduTec course "Angular State Management".

## Goal

Split the derived data of a student roster store into separate computed values, each depending only on what it needs, and show them on the page.

## Requirements

- `RosterStore` exposes `visible`, `counts`, `groups` and `averageProgress` as separate computed values
- `visible` filters by group and by a case-insensitive, trimmed search, and sorts by name or by progress (highest first, ties by name)
- `counts` and `groups` are computed over all students; their readers do not run again on search, group or sort changes
- `averageProgress` is the rounded average of visible students, 0 when nothing matches
- `RosterPageComponent` shows the group options, `Completed: N`, `At risk: N`, `No students match` and the footer `Showing N of M · average X%`

## Files to edit

- `src/roster-store.ts`
- `src/roster-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
