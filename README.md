# Find and fix: exposed Subject, mutations, subscription leak

Lesson branch for the EduTec course "Angular State Management".

## Goal

Find and fix the bugs in a course inbox built on a BehaviorSubject: the subject is exposed and written from a component, messages are changed in place, the unread counter emits repeats, and the tab title keeps listening after its component is destroyed.

## Requirements

- `InboxStore` keeps the `BehaviorSubject` private; `messages$` and `unreadCount$` are read-only streams
- `markRead`, `markAllRead`, `archive`, `receive` build a new list and new objects for changed messages; the old list and objects never change
- `unreadCount$` emits only when the count changes
- `MessageListComponent` changes messages only through store methods
- `TitleBadgeComponent` writes `(N) Inbox` or `Inbox` into `document.title` and stops listening when it is destroyed

## Files to edit

- `src/inbox-store.ts`
- `src/message-list.component.ts`
- `src/title-badge.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
