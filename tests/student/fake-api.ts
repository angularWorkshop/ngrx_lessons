import { Observable, Subject } from 'rxjs';

import type { ReviewsApi } from '../../src/reviews-api';
import type { Decision, Review } from '../../src/reviews.models';

/** One request to the fake API: the check decides when and how it ends. */
export interface PendingRequest<Answer> {
  /** true once the effect unsubscribed before the answer, i.e. canceled the request */
  canceled: boolean;
  respond(answer: Answer): void;
  fail(error: Error): void;
}

export interface ListRequest extends PendingRequest<Review[]> {
  courseId: number;
}

export interface ModerationRequest extends PendingRequest<void> {
  id: number;
  decision: Decision;
}

/**
 * Fake ReviewsApi: records every request and never answers on its own.
 * Answer with `api.listRequest(0).respond([...])`, `api.moderationRequest(0).respond()`
 * or `.fail(new Error('...'))`. The effect reacts at once: these Observables answer synchronously.
 */
export class FakeReviewsApi implements Pick<ReviewsApi, 'list' | 'moderate'> {
  readonly lists: ListRequest[] = [];
  readonly moderations: ModerationRequest[] = [];

  list(courseId: number): Observable<Review[]> {
    return pending<Review[], { courseId: number }>({ courseId }, (request) => this.lists.push(request));
  }

  moderate(id: number, decision: Decision): Observable<void> {
    return pending<void, { id: number; decision: Decision }>({ id, decision }, (request) => this.moderations.push(request));
  }

  listRequest(index: number): ListRequest {
    return pick(this.lists, index, 'list');
  }

  moderationRequest(index: number): ModerationRequest {
    return pick(this.moderations, index, 'moderate');
  }
}

/** An Observable that answers only when the check calls respond or fail on its request record. */
function pending<Answer, Args extends object>(
  args: Args,
  register: (request: PendingRequest<Answer> & Args) => void,
): Observable<Answer> {
  return new Observable<Answer>((subscriber) => {
    const answer = new Subject<Answer>();
    let settled = false;
    let canceled = false;
    register({
      ...args,
      get canceled() {
        return canceled;
      },
      respond: (value: Answer) => {
        settled = true;
        answer.next(value);
        answer.complete();
      },
      fail: (error: Error) => {
        settled = true;
        answer.error(error);
      },
    });
    const subscription = answer.subscribe(subscriber);
    return () => {
      if (!settled) canceled = true;
      subscription.unsubscribe();
    };
  });
}

function pick<Request>(requests: Request[], index: number, method: string): Request {
  const request = requests[index];
  if (!request) {
    throw new Error(`The effect made ${requests.length} ${method}() request(s), the check expected request #${index + 1}`);
  }
  return request;
}
