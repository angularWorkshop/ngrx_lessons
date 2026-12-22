import { type EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';

import { MaterialsApiActions, MaterialsPageActions } from './materials.actions';
import type { Material } from './materials.models';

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

const without = (ids: number[], id: number) => ids.filter((item) => item !== id);

export const materialsFeature = createFeature({
  name: 'materials',
  reducer: createReducer(
    initialState,
    on(MaterialsPageActions.opened, (state) => ({ ...state, loading: true })),
    on(MaterialsApiActions.materialsLoaded, (state, { materials }) =>
      materialsAdapter.setAll(
        materials.filter((material) => !state.deletingIds.includes(material.id)),
        { ...state, loading: false },
      ),
    ),
    on(MaterialsApiActions.materialsLoadFailed, (state, { error }) => ({ ...state, loading: false, error })),
    on(MaterialsPageActions.deleteClicked, (state, { material }) =>
      materialsAdapter.removeOne(material.id, {
        ...state,
        deletingIds: [...state.deletingIds, material.id],
        error: null,
      }),
    ),
    on(MaterialsApiActions.materialDeleted, (state, { id }) => ({ ...state, deletingIds: without(state.deletingIds, id) })),
    on(MaterialsApiActions.materialDeleteFailed, (state, { material, error }) =>
      materialsAdapter.addOne(material, {
        ...state,
        deletingIds: without(state.deletingIds, material.id),
        error: `Could not delete "${material.title}": ${error}`,
      }),
    ),
  ),
  extraSelectors: ({ selectMaterialsState }) => ({
    selectAllMaterials: materialsAdapter.getSelectors(selectMaterialsState).selectAll,
  }),
});
