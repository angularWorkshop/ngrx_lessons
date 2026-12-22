import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Material } from './materials.models';

/** Этот файл менять не нужно. */
export const MaterialsPageActions = createActionGroup({
  source: 'Materials Page',
  events: {
    Opened: emptyProps(),
    'Delete Clicked': props<{ material: Material }>(),
  },
});

export const MaterialsApiActions = createActionGroup({
  source: 'Materials API',
  events: {
    'Materials Loaded': props<{ materials: Material[] }>(),
    'Materials Load Failed': props<{ error: string }>(),
    'Material Deleted': props<{ id: number }>(),
    'Material Delete Failed': props<{ material: Material; error: string }>(),
  },
});
