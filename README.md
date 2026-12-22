# Task list: add, update, remove

Lesson branch for the EduTec course "Angular State Management".

## Goal

Build a task list store on withEntities: load, add, toggle, rename, remove and clear done tasks with the entity updaters, plus a filter and counters, and wire the list component.

## Requirements

- `TasksStore` keeps tasks with `withEntities<Task>()`: `ids`, `entityMap`, `entities`
- `load` replaces all tasks with the API list; `add` appends a trimmed open task with the next id (max id + 1), an empty title changes nothing
- `toggle` and `rename` replace only that task object and keep `ids`; an unknown id changes nothing
- `remove` and `clearDone` delete tasks from both `ids` and `entityMap`
- `visibleTasks` follows the `filter`, `openCount` counts open tasks; `TaskListComponent` adds, toggles and deletes tasks

## Files to edit

- `src/tasks-store.ts`
- `src/task-list.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
