# A selected-item feature

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write a generic withSelectedEntity feature that requires entity state in the store, use it in a students store with selection methods, and show the selected student.

## Requirements

- `withSelectedEntity<Entity>()` requires `EntityState<Entity>` from the store (`{ state: type<EntityState<Entity>>() }`), adds `selectedId: null` and a computed `selectedEntity` taken from `entityMap`
- `setSelectedId(id)` returns `{ selectedId: id }` for `patchState`
- `StudentsStore`: `select` ignores unknown ids, `selectNext` / `selectPrevious` move in list order and stop at the ends, removing the selected student or loading a group clears the selection
- `StudentsPageComponent` selects on click, marks the row with `selected` and shows the details or `No student selected`

## Files to edit

- `src/selected-entity.feature.ts`
- `src/students-store.ts`
- `src/students-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
