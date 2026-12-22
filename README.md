# selectSignal and dispatch: a component without logic

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move the logic out of a support tickets page: the filter lives in the Store, the visible list and the counts come from one view selector, and the component only reads it with selectSignal and dispatches page actions.

## Requirements

- `selectTicketsView` returns `{ filter, visible, counts }` built with `createSelector` from the tickets and the filter; counts are counted over all tickets
- choosing the active filter again keeps the same view object
- `TicketsPageComponent` reads the view with `store.selectSignal` and does not subscribe to the Store by hand
- a tab click dispatches only `[Tickets Page] Filter Changed`, the Close button dispatches only `[Tickets Page] Ticket Closed` with `ticketId`
- tabs read `All (N)`, `Open (N)`, `Closed (N)` with `aria-pressed` on the active one; rows read `#<id> <title> · <status>` (`data-testid="ticket"`); an empty list shows `No tickets`

## Files to edit

- `src/tickets.selectors.ts`
- `src/tickets-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
