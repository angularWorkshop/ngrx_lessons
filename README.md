# Route parameter selectors

Lesson branch for the EduTec course "Angular State Management".

## Goal

Connect the Angular Router to the NgRx Store with @ngrx/router-store and read the open lesson from the URL through selectors, so the lesson page takes everything from the store and follows every navigation.

## Requirements

- `appProviders` keeps the router state under the `router` key with `routerReducer` and `provideRouterStore()`
- `selectCourseId` and `selectLessonId` turn route parameters into positive whole numbers or `null`; `selectTab` reads `?tab=` and falls back to `video`
- `selectCourseLessons`, `selectCurrentLesson` and `selectNextLessonId` combine the URL with the lessons feature; `selectCourseLessons` keeps the same array while only the tab changes
- `LessonPageComponent` reads only the store: title, tab, a `Next lesson` link and `Lesson not found`, and follows a move to another lesson without being recreated

## Files to edit

- `src/app.config.ts`
- `src/route.selectors.ts`
- `src/lesson-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
