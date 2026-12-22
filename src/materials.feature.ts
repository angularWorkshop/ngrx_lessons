import { type EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';

import { MaterialsApiActions, MaterialsPageActions } from './materials.actions';
import type { Material } from './materials.models';

/**
 * TODO: сейчас материал исчезает из списка только после ответа сервера, почти через секунду.
 * Сделай удаление оптимистичным: материал уходит из списка сразу, а при ошибке возвращается
 * на своё место с понятным текстом ошибки. Перезагрузка списка во время удаления
 * не должна возвращать материал, который ещё удаляется.
 */
export interface MaterialsState extends EntityState<Material> {
  loading: boolean;
  deletingIds: number[];
  error: string | null;
}

export const materialsAdapter = createEntityAdapter<Material>({
  sortComparer: (a, b) => a.title.localeCompare(b.title),
});

const initialState: MaterialsState = materialsAdapter.getInitialState({
  loading: false,
  deletingIds: [],
  error: null,
});

export const materialsFeature = createFeature({
  name: 'materials',
  reducer: createReducer(
    initialState,
    on(MaterialsPageActions.opened, (state) => ({ ...state, loading: true })),
    on(MaterialsApiActions.materialsLoaded, (state, { materials }) =>
      materialsAdapter.setAll(materials, { ...state, loading: false }),
    ),
    on(MaterialsApiActions.materialsLoadFailed, (state, { error }) => ({ ...state, loading: false, error })),
    on(MaterialsPageActions.deleteClicked, (state) => ({ ...state, error: null })),
    on(MaterialsApiActions.materialDeleted, (state, { id }) => materialsAdapter.removeOne(id, state)),
    on(MaterialsApiActions.materialDeleteFailed, (state, { material, error }) => ({
      ...state,
      error: `Could not delete "${material.title}": ${error}`,
    })),
  ),
  extraSelectors: ({ selectMaterialsState }) => ({
    selectAllMaterials: materialsAdapter.getSelectors(selectMaterialsState).selectAll,
  }),
});
