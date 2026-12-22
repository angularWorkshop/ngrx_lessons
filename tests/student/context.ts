import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { GradesApi } from '../../src/grades-api';
import { GradesStore } from '../../src/grades-store';
import { FakeGradesApi } from './fake-api';

/** What every check receives: a fresh store and the fake API it talks to. */
export interface GradesContext {
  store: GradesStore;
  api: FakeGradesApi;
}

/**
 * Builds a new TestBed module for one check. StoreClass lets the same check run on a broken copy of the store:
 * whoever asks for GradesStore gets an instance of StoreClass.
 */
export function makeContext(StoreClass: Type<unknown> = GradesStore): GradesContext {
  TestBed.resetTestingModule();
  const api = new FakeGradesApi();
  TestBed.configureTestingModule({
    providers: [
      { provide: GradesApi, useValue: api },
      { provide: GradesStore, useClass: StoreClass },
    ],
  });
  return { api, store: TestBed.inject(GradesStore) };
}
