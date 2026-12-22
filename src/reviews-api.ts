import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';

import type { Decision, Review } from './reviews.models';

const REVIEWS: Record<number, Review[]> = {
  7: [
    { id: 71, author: 'Anna Petrova', text: 'Clear examples, good pace.', status: 'pending' },
    { id: 72, author: 'Boris Kim', text: 'The tests helped a lot.', status: 'approved' },
  ],
  8: [{ id: 81, author: 'Maria Ivanova', text: 'Too fast in the second half.', status: 'pending' }],
};

/**
 * API отзывов. Сервера в StackBlitz нет, ответ собирается здесь же с задержкой как у сети.
 * В тестах вместо него ненастоящий API: проверка сама решает, когда и чем ответит каждый запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ReviewsApi {
  list(courseId: number): Observable<Review[]> {
    return of(courseId).pipe(
      delay(500),
      map((id) => {
        const reviews = REVIEWS[id];
        if (!reviews) throw new Error(`Course ${id} not found`);
        return reviews.map((review) => ({ ...review }));
      }),
    );
  }

  moderate(_id: number, _decision: Decision): Observable<void> {
    return of(undefined).pipe(delay(400));
  }
}
