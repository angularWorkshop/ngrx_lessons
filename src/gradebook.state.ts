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

const EMPTY_GRADEBOOK: GradebookStateModel = { groupId: null, students: [], status: 'idle', error: null };

@State<GradebookStateModel>({ name: 'gradebook', defaults: EMPTY_GRADEBOOK })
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

  @Action(SelectGroup, { cancelUncompleted: true })
  selectGroup(ctx: StateContext<GradebookStateModel>, { groupId }: SelectGroup): Observable<Student[]> {
    ctx.setState({ groupId, students: [], status: 'loading', error: null });
    const stillSelected = () => ctx.getState().groupId === groupId;
    return this.api.getStudents(groupId).pipe(
      tap((students) => {
        if (stillSelected()) ctx.patchState({ students, status: 'loaded' });
      }),
      catchError((error: unknown) => {
        if (stillSelected()) ctx.patchState({ status: 'error', error: error instanceof Error ? error.message : String(error) });
        return EMPTY;
      }),
    );
  }

  @Action(ClearGroup)
  clear(ctx: StateContext<GradebookStateModel>): void {
    ctx.setState(EMPTY_GRADEBOOK);
  }
}
