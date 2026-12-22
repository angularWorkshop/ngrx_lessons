import { Injectable, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap, tap } from 'rxjs';

import { LessonsApi, type CourseId, type Lesson } from './lessons-api';

@Injectable({ providedIn: 'root' })
export class CourseStore {
  private readonly api = inject(LessonsApi);

  private readonly _courseId = signal<CourseId>('angular');
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly courseId = this._courseId.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly lessons = toSignal(
    toObservable(this._courseId).pipe(
      tap(() => {
        this._loading.set(true);
        this._error.set(null);
      }),
      switchMap((courseId) =>
        this.api.lessons(courseId).pipe(
          catchError((error: unknown) => {
            this._error.set(error instanceof Error ? error.message : String(error));
            return of<Lesson[]>([]);
          }),
        ),
      ),
      tap(() => this._loading.set(false)),
    ),
    { initialValue: [] },
  );

  selectCourse(courseId: CourseId): void {
    this._courseId.set(courseId);
  }
}
