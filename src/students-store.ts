import { inject } from '@angular/core';
import { signalStore, withMethods } from '@ngrx/signals';
import { withEntities } from '@ngrx/signals/entities';

import { withSelectedEntity } from './selected-entity.feature';
import { StudentsApi, type Student } from './students-api';

/**
 * Студенты группы и выбранный студент, чья карточка открыта справа.
 *
 * TODO: методы пока заглушки. Выбор меняй через setSelectedId из фичи. Правила — в задании к уроку.
 */
export const StudentsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Student>(),
  withSelectedEntity<Student>(),
  withMethods((store, api = inject(StudentsApi)) => ({
    async load(groupId: number): Promise<void> {},
    select(id: number): void {},
    selectNext(): void {},
    selectPrevious(): void {},
    remove(id: number): void {},
  })),
);
