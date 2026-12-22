import { signalStoreFeature, type, withComputed, withState } from '@ngrx/signals';
import type { EntityId, EntityState } from '@ngrx/signals/entities';

export interface SelectedEntityState {
  selectedId: EntityId | null;
}

export function withSelectedEntity<Entity>() {
  return signalStoreFeature(
    { state: type<EntityState<Entity>>() },
    withState<SelectedEntityState>({ selectedId: null }),
    withComputed(({ entityMap, selectedId }) => ({
      selectedEntity: (): Entity | null => {
        const id = selectedId();
        return id === null ? null : (entityMap()[id] ?? null);
      },
    })),
  );
}

export function setSelectedId(id: EntityId | null): SelectedEntityState {
  return { selectedId: id };
}
