import { inject } from '@angular/core';
import { patchState, signalStore, withMethods } from '@ngrx/signals';
import { removeEntity, setAllEntities, withEntities } from '@ngrx/signals/entities';

import { setSelectedId, withSelectedEntity } from './selected-entity.feature';
import { StudentsApi, type Student } from './students-api';

export const StudentsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Student>(),
  withSelectedEntity<Student>(),
  withMethods((store, api = inject(StudentsApi)) => {
    const move = (step: 1 | -1) => {
      const ids = store.ids();
      if (ids.length === 0) return;
      const current = store.selectedId();
      const index = current === null ? -1 : ids.indexOf(current);
      const next = current === null ? 0 : Math.min(Math.max(index + step, 0), ids.length - 1);
      patchState(store, setSelectedId(ids[next] ?? null));
    };
    return {
      async load(groupId: number): Promise<void> {
        const students = await api.listGroup(groupId);
        patchState(store, setAllEntities(students), setSelectedId(null));
      },
      select(id: number): void {
        if (store.entityMap()[id]) patchState(store, setSelectedId(id));
      },
      selectNext(): void {
        move(1);
      },
      selectPrevious(): void {
        move(-1);
      },
      remove(id: number): void {
        patchState(store, removeEntity(id), store.selectedId() === id ? setSelectedId(null) : {});
      },
    };
  }),
);
