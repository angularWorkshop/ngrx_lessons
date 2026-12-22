# Moving a feature from NgRx Store to SignalStore step by step

Lesson branch for the EduTec course "Angular State Management".

## Goal

Move the notifications feature from NgRx Store (actions, reducer, selectors, effects, facade) to a SignalStore without changing what the panel and the tests see, while the auth feature stays on the Store.

## Requirements

- `NotificationsStore` is a `signalStore` with the state `{ items, status, error }`, computed `unreadCount` and `loading`, and the methods `open()`, `markRead(id)`, `markAllRead()`
- it keeps the old behavior: a second `open()` drops the first request, `markRead` is optimistic with a rollback, repeated `markAllRead()` clicks send one request
- `[Auth] Logged Out` dispatched to the Store clears the notifications
- `provideNotifications()` provides `NOTIFICATIONS` from `NotificationsStore` and no longer registers the old feature state and effects

## Files to edit

- `src/notifications-store.ts`
- `src/notifications.providers.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
