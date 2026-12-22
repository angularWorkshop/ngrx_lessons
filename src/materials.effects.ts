import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { MaterialsApi } from './materials-api';
import { MaterialsApiActions, MaterialsPageActions } from './materials.actions';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const loadMaterials = createEffect(
  (actions$ = inject(Actions), api = inject(MaterialsApi)) =>
    actions$.pipe(
      ofType(MaterialsPageActions.opened),
      exhaustMap(() =>
        api.load().pipe(
          map((materials) => MaterialsApiActions.materialsLoaded({ materials })),
          catchError((error: unknown) => of(MaterialsApiActions.materialsLoadFailed({ error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);

/**
 * TODO: пока удаление ждало сервер, exhaustMap защищал от двойного клика. Когда материал исчезает
 * из списка сразу, пользователь успевает удалить следующий, пока первый запрос ещё идёт.
 * Подбери оператор под этот сценарий.
 */
export const deleteMaterial = createEffect(
  (actions$ = inject(Actions), api = inject(MaterialsApi)) =>
    actions$.pipe(
      ofType(MaterialsPageActions.deleteClicked),
      exhaustMap(({ material }) =>
        api.delete(material.id).pipe(
          map(() => MaterialsApiActions.materialDeleted({ id: material.id })),
          catchError((error: unknown) => of(MaterialsApiActions.materialDeleteFailed({ material, error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);
