import { signalStoreFeature, withComputed, withState } from '@ngrx/signals';
import type { EntityId } from '@ngrx/signals/entities';

export interface SelectedEntityState {
  selectedId: EntityId | null;
}

/*
 * Фича «выбранный элемент» для любого стора с withEntities: поле selectedId и вычисляемый selectedEntity.
 *
 * TODO: сейчас здесь заглушки. Фича должна требовать, чтобы в сторе перед ней уже были сущности,
 * и брать выбранный элемент из entityMap. Правила — в задании к уроку.
 */
export function withSelectedEntity<Entity>() {
  return signalStoreFeature(
    withState<SelectedEntityState>({ selectedId: null }),
    withComputed(() => ({
      selectedEntity: (): Entity | null => null,
    })),
  );
}

export function setSelectedId(id: EntityId | null): SelectedEntityState {
  return { selectedId: null };
}
