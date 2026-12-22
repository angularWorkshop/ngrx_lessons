# Find and fix: components reaching into another feature's store

Lesson branch for the EduTec course "Angular State Management".

## Goal

Two features of a learning platform, the catalog and my courses, reach into each other's stores. Find the boundary bugs and make every feature talk to the other only through its public signals and methods.

## Requirements

- `EnrollmentStore` loads the enrolled courses itself, once, when it is created; its state is protected and nobody else calls the load
- enrolling from the catalog goes through `EnrollmentStore.enroll(id)`: the API is called, `Enrolling…` is shown while it runs, the error is shown as `Could not enroll: <message>`
- `CatalogStore.cards` reads the enrolled and pending ids live from `EnrollmentStore` instead of keeping its own copy
- `HeaderComponent` shows `My courses: N` from `EnrollmentStore.count` on any page and does not depend on the catalog or its search

## Files to edit

- `src/enrollment-store.ts`
- `src/catalog-store.ts`
- `src/catalog-page.component.ts`
- `src/header.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
