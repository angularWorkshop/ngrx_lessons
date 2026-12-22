import { Injectable, inject } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';
import { EMPTY, type Observable, catchError, tap } from 'rxjs';

import { ClearGroup, SelectGroup } from './gradebook.actions';
import { StudentsApi, type Student } from './students-api';

export type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface GradebookStateModel {
  groupId: number | null;
  students: Student[];
  status: LoadStatus;
  error: string | null;
}

/**
 * Журнал группы.
 *
 * TODO: пока группы выбирают по одной, всё работает. Если быстро нажать «Group A», потом «Group B»,
 * старый запрос продолжает идти, а после «Clear» поздний ответ возвращает на экран студентов.
 * Сделай так, чтобы на экран попадал только ответ последнего выбора. Правила — в задании к уроку.
 */
@State<GradebookStateModel>({
  name: 'gradebook',
  defaults: { groupId: null, students: [], status: 'idle', error: null },
})
@Injectable()
export class GradebookState {
  private readonly api = inject(StudentsApi);

  @Selector()
  static groupId(state: GradebookStateModel): number | null {
    return state.groupId;
  }

  @Selector()
  static students(state: GradebookStateModel): Student[] {
    return state.students;
  }

  @Selector()
  static status(state: GradebookStateModel): LoadStatus {
    return state.status;
  }

  @Selector()
  static error(state: GradebookStateModel): string | null {
    return state.error;
  }

  @Action(SelectGroup)
  selectGroup(ctx: StateContext<GradebookStateModel>, { groupId }: SelectGroup): Observable<Student[]> {
    ctx.patchState({ groupId, status: 'loading', error: null });
    return this.api.getStudents(groupId).pipe(
      tap((students) => ctx.patchState({ students, status: 'loaded' })),
      catchError((error: unknown) => {
        ctx.patchState({ status: 'error', error: error instanceof Error ? error.message : String(error) });
        return EMPTY;
      }),
    );
  }

  @Action(ClearGroup)
  clear(ctx: StateContext<GradebookStateModel>): void {
    ctx.patchState({ groupId: null, students: [] });
  }
}
