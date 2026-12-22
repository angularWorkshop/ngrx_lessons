import { Observable, type Subscriber } from 'rxjs';

import { StudentsApi, type Student } from '../../src/students-api';

interface Call {
  groupId: number;
  /** The state unsubscribed before the answer came: the request was canceled. */
  canceled: boolean;
  answered: boolean;
  subscriber: Subscriber<Student[]>;
}

/**
 * Fake StudentsApi: records every request and answers only when the test says so.
 * Answering a canceled request changes nothing, like an aborted HTTP request.
 */
export class FakeStudentsApi implements Pick<StudentsApi, 'getStudents'> {
  readonly calls: Call[] = [];

  getStudents(groupId: number): Observable<Student[]> {
    return new Observable<Student[]>((subscriber) => {
      const call: Call = { groupId, canceled: false, answered: false, subscriber };
      this.calls.push(call);
      return () => {
        if (!call.answered) call.canceled = true;
      };
    });
  }

  respond(index: number, students: Student[]): void {
    const call = this.call(index);
    call.answered = true;
    call.subscriber.next(students);
    call.subscriber.complete();
  }

  fail(index: number, error: Error): void {
    const call = this.call(index);
    call.answered = true;
    call.subscriber.error(error);
  }

  call(index: number): Call {
    const call = this.calls[index];
    if (!call) throw new Error(`The state requested students ${this.calls.length} time(s), the test expected request #${index + 1}`);
    return call;
  }
}

export const GROUP_A = [
  { id: 11, name: 'Anna Petrova' },
  { id: 12, name: 'Ivan Sokolov' },
];
export const GROUP_B = [{ id: 21, name: 'Oleg Smirnov' }];
