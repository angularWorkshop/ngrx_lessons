import { Observable, Subject } from 'rxjs';

import { UsersApi, type User } from '../../src/users-api';

/** One request to the fake API: the test decides when and how it ends. */
export interface FakeCall {
  query: string;
  /** true once the store unsubscribed, i.e. canceled the request */
  canceled: boolean;
  respond(users: User[]): void;
  fail(error: Error): void;
}

/** Fake UsersApi: records every subscription and never answers on its own. */
export class FakeUsersApi implements Pick<UsersApi, 'search'> {
  readonly calls: FakeCall[] = [];

  search(query: string): Observable<User[]> {
    return new Observable<User[]>((subscriber) => {
      const response = new Subject<User[]>();
      let settled = false;
      const call: FakeCall = {
        query,
        canceled: false,
        respond: (users) => {
          settled = true;
          response.next(users);
          response.complete();
        },
        fail: (error) => {
          settled = true;
          response.error(error);
        },
      };
      this.calls.push(call);
      const sub = response.subscribe(subscriber);
      return () => {
        if (!settled) call.canceled = true;
        sub.unsubscribe();
      };
    });
  }

  call(index: number): FakeCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}

export const user = (id: number, name: string): User => ({ id, name, email: `${name.toLowerCase()}@example.com` });
