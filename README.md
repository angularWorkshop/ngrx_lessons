# One feature on a service store, SignalStore and Store

Lesson branch for the EduTec course "Angular State Management".

## Goal

Repeat a ready service store as a SignalStore and as an NgRx Store feature, so that the same component and the same tests work on top of all three.

## Requirements

- `SignalChecklist` keeps `lessons` and `filter` in `withState`, computes `visible` and `remaining`, and has `toggle(id)` and `setFilter(filter)`
- `checklistFeature` handles `ChecklistActions.lessonToggled` and `ChecklistActions.filterChanged` and has the `selectVisible` and `selectRemaining` selectors
- `StoreChecklist` reads the feature through `selectSignal` and dispatches the actions
- all three implementations pass the same behavior tests and drive the same `ChecklistComponent`

## Files to edit

- `src/signal-checklist.ts`
- `src/store-checklist.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
