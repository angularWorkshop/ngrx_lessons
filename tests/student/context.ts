import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BoardStore } from '../../src/board-store';
import { TasksApi } from '../../src/tasks-api';
import { FakeTasksApi } from './fake-api';

/** What every check receives: a fresh store and the fake API it talks to. */
export interface BoardContext {
  store: InstanceType<typeof BoardStore>;
  api: FakeTasksApi;
}

/**
 * Builds a new TestBed module for one check. StoreClass lets the same check run on a broken copy of the store:
 * whoever asks for BoardStore gets an instance of StoreClass.
 */
export function makeContext(StoreClass: Type<unknown> = BoardStore): BoardContext {
  TestBed.resetTestingModule();
  const api = new FakeTasksApi();
  TestBed.configureTestingModule({
    providers: [
      { provide: TasksApi, useValue: api },
      { provide: BoardStore, useClass: StoreClass },
    ],
  });
  return { api, store: TestBed.inject(BoardStore) };
}
