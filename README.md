# Уроки курса «Angular: управление состоянием» на edutec

> Это практика к курсу **[«Angular: управление состоянием» на edutec](https://courses.edutec.it.com/ngrx/home)**. Теория, задания и встроенный редактор — на платформе: [courses.edutec.it.com](https://courses.edutec.it.com).

У каждого упражнения две ветки: `lesson-…` — стартовый код, он открывается в StackBlitz; `answer-…` — эталонное решение.
Тесты запускаются сами после загрузки StackBlitz.

## S01. Где живёт состояние

### T01. Виды состояния: локальное, общее, серверное, в URL, в форме

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Вычисляемое состояние вместо копий | `lesson-topic-01-exercise-01-derived-state` | `answer-topic-01-exercise-01-derived-state` |
| 2 | Общее состояние двух компонентов в сервисе | `lesson-topic-01-exercise-02-lift-to-service` | `answer-topic-01-exercise-02-lift-to-service` |

### T02. Неизменяемые обновления

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Найди и исправь: мутации внутри сигнала | `lesson-topic-02-exercise-01-mutation-bugs` | `answer-topic-02-exercise-01-mutation-bugs` |
| 2 | Вложенные объекты и сравнение в computed | `lesson-topic-02-exercise-02-nested-equal` | `answer-topic-02-exercise-02-nested-equal` |

## S02. Стор на сервисе с сигналами

### T03. Сервис-стор

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Корзина: состояние закрыто, наружу только чтение и методы | `lesson-topic-03-exercise-01-cart-store` | `answer-topic-03-exercise-01-cart-store` |
| 2 | Производные данные стора: итоги, фильтры, счётчики | `lesson-topic-03-exercise-02-derived-selectors` | `answer-topic-03-exercise-02-derived-selectors` |

### T04. Асинхронность в сервис-сторе

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Загрузка, ошибка и данные без «залипших» флагов | `lesson-topic-04-exercise-01-loading-states` | `answer-topic-04-exercise-01-loading-states` |
| 2 | Гонка запросов: на экране ответ последнего | `lesson-topic-04-exercise-02-request-race` | `answer-topic-04-exercise-02-request-race` |
| 3 | Оптимистичное обновление с откатом | `lesson-topic-04-exercise-03-optimistic-rollback` | `answer-topic-04-exercise-03-optimistic-rollback` |

### T05. Тесты сервис-стора

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Тесты стора: состояния, ошибки, гонки | `lesson-topic-05-exercise-01-store-tests` | `answer-topic-05-exercise-01-store-tests` |

## S03. Стор на RxJS

### T06. Сервис на BehaviorSubject

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Стор на BehaviorSubject с выборкой полей | `lesson-topic-06-exercise-01-subject-store` | `answer-topic-06-exercise-01-subject-store` |
| 2 | Найди и исправь: открытый Subject, мутации, утечка подписки | `lesson-topic-06-exercise-02-subject-bugs` | `answer-topic-06-exercise-02-subject-bugs` |

### T07. Переход на сигналы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Мост между Observable и сигналами без двойных запросов | `lesson-topic-07-exercise-01-interop-bridge` | `answer-topic-07-exercise-01-interop-bridge` |
| 2 | Перевести стор на сигналы, не ломая его API | `lesson-topic-07-exercise-02-migrate-store` | `answer-topic-07-exercise-02-migrate-store` |

## S04. Серверное состояние

### T08. httpResource и resource в сторе

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Загрузка, ошибка и перезагрузка через resource | `lesson-topic-08-exercise-01-resource-states` | `answer-topic-08-exercise-01-resource-states` |
| 2 | Параметры поменялись: старый запрос отменён | `lesson-topic-08-exercise-02-resource-params` | `answer-topic-08-exercise-02-resource-params` |

### T09. Кэш

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Кэш со временем жизни и ручным сбросом | `lesson-topic-09-exercise-01-ttl-cache` | `answer-topic-09-exercise-01-ttl-cache` |
| 2 | Один запрос на всех: склейка одинаковых запросов | `lesson-topic-09-exercise-02-dedupe-requests` | `answer-topic-09-exercise-02-dedupe-requests` |

### T10. Мутации

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Сохранение с оптимистичным обновлением и сбросом списка | `lesson-topic-10-exercise-01-save-and-invalidate` | `answer-topic-10-exercise-01-save-and-invalidate` |

## S05. Состояние в URL

### T11. Query-параметры как источник правды

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Фильтры в адресной строке | `lesson-topic-11-exercise-01-filters-in-url` | `answer-topic-11-exercise-01-filters-in-url` |
| 2 | Пагинация и сортировка, кнопка «Назад» работает | `lesson-topic-11-exercise-02-paging-sorting` | `answer-topic-11-exercise-02-paging-sorting` |

### T12. Параметры маршрута во входах компонента

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | withComponentInputBinding вместо подписки на ActivatedRoute | `lesson-topic-12-exercise-01-input-binding` | `answer-topic-12-exercise-01-input-binding` |

## S06. Формы и черновики

### T13. Черновик и несохранённые изменения

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Защита от ухода со страницы с несохранёнными изменениями | `lesson-topic-13-exercise-01-unsaved-guard` | `answer-topic-13-exercise-01-unsaved-guard` |
| 2 | Автосохранение черновика с задержкой | `lesson-topic-13-exercise-02-autosave-draft` | `answer-topic-13-exercise-02-autosave-draft` |

### T14. Форма и стор

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Форма редактирования и стор без циклов обновлений | `lesson-topic-14-exercise-01-form-sync` | `answer-topic-14-exercise-01-form-sync` |

## S07. NgRx SignalStore

### T15. withState, withComputed, withMethods

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Сервис-стор переезжает на SignalStore | `lesson-topic-15-exercise-01-from-service` | `answer-topic-15-exercise-01-from-service` |
| 2 | patchState и неизменяемость | `lesson-topic-15-exercise-02-patch-state` | `answer-topic-15-exercise-02-patch-state` |

### T16. Асинхронность: rxMethod

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Поиск с задержкой и отменой | `lesson-topic-16-exercise-01-search` | `answer-topic-16-exercise-01-search` |
| 2 | Своя фича статуса запроса | `lesson-topic-16-exercise-02-request-status` | `answer-topic-16-exercise-02-request-status` |

### T17. withHooks, withProps и DI

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Загрузка при создании стора, очистка при уничтожении | `lesson-topic-17-exercise-01-lifecycle` | `answer-topic-17-exercise-01-lifecycle` |

### T18. Сущности: withEntities

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Список задач: добавить, обновить, удалить | `lesson-topic-18-exercise-01-task-list` | `answer-topic-18-exercise-01-task-list` |
| 2 | Несколько коллекций в одном сторе | `lesson-topic-18-exercise-02-named-collections` | `answer-topic-18-exercise-02-named-collections` |

### T19. Свои фичи: signalStoreFeature

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Фича «выбранный элемент» | `lesson-topic-19-exercise-01-selected-entity` | `answer-topic-19-exercise-01-selected-entity` |
| 2 | Фича «пагинация» в двух сторах | `lesson-topic-19-exercise-02-pagination-feature` | `answer-topic-19-exercise-02-pagination-feature` |

### T20. Тесты SignalStore

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Тесты стора с подменой API | `lesson-topic-20-exercise-01-store-tests` | `answer-topic-20-exercise-01-store-tests` |

## S08. NgRx Store

### T21. Действия, редьюсеры, createFeature

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Фича «каталог»: действия через createActionGroup | `lesson-topic-21-exercise-01-catalog-feature` | `answer-topic-21-exercise-01-catalog-feature` |
| 2 | Найди и исправь: мутации в редьюсере и лишние действия | `lesson-topic-21-exercise-02-reducer-bugs` | `answer-topic-21-exercise-02-reducer-bugs` |

### T22. Селекторы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Составные селекторы и мемоизация | `lesson-topic-22-exercise-01-memoized-selectors` | `answer-topic-22-exercise-01-memoized-selectors` |
| 2 | Селекторы с параметрами без утечек памяти | `lesson-topic-22-exercise-02-parameterized-selectors` | `answer-topic-22-exercise-02-parameterized-selectors` |

### T23. Компонент и Store

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | selectSignal и dispatch: компонент без логики | `lesson-topic-23-exercise-01-dumb-component` | `answer-topic-23-exercise-01-dumb-component` |

## S09. NgRx Effects и Entity

### T24. Эффекты

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Загрузка через эффект | `lesson-topic-24-exercise-01-load-effect` | `answer-topic-24-exercise-01-load-effect` |
| 2 | switchMap, concatMap, exhaustMap: выбор под сценарий | `lesson-topic-24-exercise-02-flattening-operators` | `answer-topic-24-exercise-02-flattening-operators` |

### T25. Ошибки и повторы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Ошибка не убивает эффект, повтор с ограничением | `lesson-topic-25-exercise-01-resilient-effect` | `answer-topic-25-exercise-01-resilient-effect` |

### T26. @ngrx/entity

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Адаптер и нормализованные данные | `lesson-topic-26-exercise-01-entity-adapter` | `answer-topic-26-exercise-01-entity-adapter` |
| 2 | Оптимистичное удаление с откатом | `lesson-topic-26-exercise-02-optimistic-delete` | `answer-topic-26-exercise-02-optimistic-delete` |

### T27. Router Store

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Селекторы параметров маршрута | `lesson-topic-27-exercise-01-route-selectors` | `answer-topic-27-exercise-01-route-selectors` |

### T28. Тесты Store и эффектов

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Тесты редьюсера и селекторов | `lesson-topic-28-exercise-01-reducer-selector-tests` | `answer-topic-28-exercise-01-reducer-selector-tests` |
| 2 | Тесты эффектов с provideMockActions и MockStore | `lesson-topic-28-exercise-02-effect-tests` | `answer-topic-28-exercise-02-effect-tests` |

## S10. NGXS

### T29. Состояние, действия, селекторы

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Та же фича «каталог» на NGXS | `lesson-topic-29-exercise-01-catalog-ngxs` | `answer-topic-29-exercise-01-catalog-ngxs` |
| 2 | Селекторы NGXS и чтение в компоненте через сигнал | `lesson-topic-29-exercise-02-ngxs-selectors` | `answer-topic-29-exercise-02-ngxs-selectors` |

### T30. Асинхронные действия

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Действие возвращает Observable: статусы и ошибки | `lesson-topic-30-exercise-01-async-action` | `answer-topic-30-exercise-01-async-action` |
| 2 | cancelUncompleted и порядок действий | `lesson-topic-30-exercise-02-cancel-uncompleted` | `answer-topic-30-exercise-02-cancel-uncompleted` |

### T31. Плагины и тесты

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Сохранение в localStorage и тесты состояния | `lesson-topic-31-exercise-01-storage-and-tests` | `answer-topic-31-exercise-01-storage-and-tests` |

## S11. Архитектура и выбор

### T32. Один экран — три реализации

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Одна фича на сервис-сторе, SignalStore и Store | `lesson-topic-32-exercise-01-compare` | `answer-topic-32-exercise-01-compare` |

### T33. Границы фичи

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Фасад над стором | `lesson-topic-33-exercise-01-facade` | `answer-topic-33-exercise-01-facade` |
| 2 | Найди и исправь: компоненты лезут в чужой стор | `lesson-topic-33-exercise-02-boundary-bugs` | `answer-topic-33-exercise-02-boundary-bugs` |

### T34. Миграция

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Перевести фичу с NgRx Store на SignalStore по шагам | `lesson-topic-34-exercise-01-store-to-signal-store` | `answer-topic-34-exercise-01-store-to-signal-store` |

### T35. Производительность

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Найди и исправь: лишние пересчёты и перерисовки | `lesson-topic-35-exercise-01-extra-recomputes` | `answer-topic-35-exercise-01-extra-recomputes` |

## S12. Итоговый проект

### T36. Доска задач с общим состоянием

| # | Упражнение | Старт | Решение |
|---|---|---|---|
| 1 | Сторы, URL, кэш и оптимистичные обновления | `lesson-topic-36-exercise-01-board-state` | `answer-topic-36-exercise-01-board-state` |
| 2 | Тесты ключевых сценариев доски | `lesson-topic-36-exercise-02-board-tests` | `answer-topic-36-exercise-02-board-tests` |
