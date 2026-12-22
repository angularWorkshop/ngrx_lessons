import { Observable, Subject } from 'rxjs';

import { HomeworkApi, type Submission } from '../../src/homework-api';

/** One request to the fake API: the check decides when and how it ends. */
export interface PendingRequest {
  groupId: number;
  /** true once the store unsubscribed before the answer, i.e. canceled the request */
  canceled: boolean;
  respond(submissions: Submission[]): void;
  fail(error: Error): void;
}

/**
 * Fake HomeworkApi: records every request and never answers on its own.
 * Answer a request with `api.request(0).respond([...])` or `api.request(0).fail(new Error('...'))`.
 * The store reacts at once: Observables here answer synchronously, no await needed.
 */
export class FakeHomeworkApi implements Pick<HomeworkApi, 'submissions'> {
  readonly requests: PendingRequest[] = [];

  submissions(groupId: number): Observable<Submission[]> {
    return new Observable<Submission[]>((subscriber) => {
      const answer = new Subject<Submission[]>();
      let settled = false;
      const request: PendingRequest = {
        groupId,
        canceled: false,
        respond: (submissions) => {
          settled = true;
          answer.next(submissions);
          answer.complete();
        },
        fail: (error) => {
          settled = true;
          answer.error(error);
        },
      };
      this.requests.push(request);
      const subscription = answer.subscribe(subscriber);
      return () => {
        if (!settled) request.canceled = true;
        subscription.unsubscribe();
      };
    });
  }

  request(index: number): PendingRequest {
    const request = this.requests[index];
    if (!request) {
      throw new Error(`The store made ${this.requests.length} request(s), the check expected request #${index + 1}`);
    }
    return request;
  }
}

export const submission = (id: number, student: string, score: number | null): Submission => ({ id, student, score });
