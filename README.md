# Derived state instead of copies

Lesson branch for the EduTec course "Angular State Management".

## Goal

Rewrite a task list whose filtered list, selected task and summary are stored as copies that drift from the tasks: keep only the sources in signals and compute everything else with computed.

## Requirements

- `TaskListComponent` keeps `tasks`, `filter` and `selectedId` in writable signals; `visibleTasks` and `selectedTask` are read-only `computed` values
- after any `add`, `toggle`, `rename`, `remove` or `setFilter` the list shows exactly the tasks that match the filter
- the details (`data-testid="details"`) show the current title and status of the selected task and disappear when it is removed
- `add` trims the title, gives the next id and ignores an empty title
- `TaskSummaryComponent` derives `N of M done`, `All done` and `No tasks` from its `tasks` input and follows every new input value

## Files to edit

- `src/task-list.component.ts`
- `src/task-summary.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
