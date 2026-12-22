import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { HomeworkApi } from '../../src/homework-api';
import { HomeworkStore } from '../../src/homework-store';
import { FakeHomeworkApi } from './fake-api';

/** What every check receives: a fresh store and the fake API it talks to. */
export interface HomeworkContext {
  store: InstanceType<typeof HomeworkStore>;
  api: FakeHomeworkApi;
}

/**
 * Builds a new TestBed module for one check. HomeworkStore is not providedIn root,
 * so it is listed in providers; StoreClass lets the same check run on a broken copy of the store.
 */
export function makeContext(StoreClass: Type<unknown> = HomeworkStore): HomeworkContext {
  TestBed.resetTestingModule();
  const api = new FakeHomeworkApi();
  TestBed.configureTestingModule({
    providers: [
      { provide: HomeworkApi, useValue: api },
      { provide: HomeworkStore, useClass: StoreClass },
    ],
  });
  return { api, store: TestBed.inject(HomeworkStore) };
}
