import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { ScannedActionsSubject, Store, provideState, provideStore } from '@ngrx/store';
import { Subject } from 'rxjs';

import { CatalogApi } from '../../src/catalog-api';
import { CatalogPageActions } from '../../src/catalog.actions';
import * as catalogEffects from '../../src/catalog.effects';
import { catalogFeature } from '../../src/catalog.feature';
import type { Product } from '../../src/catalog.models';
import { CatalogPageComponent } from '../../src/catalog-page.component';

/** Fake CatalogApi: every call returns a Subject the test answers through. */
class FakeCatalogApi implements Pick<CatalogApi, 'loadProducts'> {
  readonly calls: Subject<Product[]>[] = [];

  loadProducts() {
    const response = new Subject<Product[]>();
    this.calls.push(response);
    return response.asObservable();
  }

  respond(index: number, products: Product[]): void {
    const call = this.calls[index];
    if (!call) throw new Error(`The API got ${this.calls.length} call(s), the test expected call #${index + 1}`);
    call.next(products);
    call.complete();
  }

  fail(index: number, error: Error): void {
    const call = this.calls[index];
    if (!call) throw new Error(`The API got ${this.calls.length} call(s), the test expected call #${index + 1}`);
    call.error(error);
  }
}

const headphones: Product = { id: 1, title: 'Wireless headphones', category: 'audio', price: 120 };
const stand: Product = { id: 4, title: 'Laptop stand', category: 'accessories', price: 35 };

function setup() {
  const api = new FakeCatalogApi();
  TestBed.configureTestingModule({
    providers: [
      provideStore(),
      provideState(catalogFeature),
      provideEffects(catalogEffects),
      { provide: CatalogApi, useValue: api },
    ],
  });
  const store = TestBed.inject(Store);
  const types: string[] = [];
  TestBed.inject(ScannedActionsSubject).subscribe((action) => {
    if (action.type.startsWith('[')) types.push(action.type);
  });
  const catalog = store.selectSignal(catalogFeature.selectCatalogState);
  return { api, store, types, catalog };
}

describe('loadProducts effect', () => {
  it('calls the API only after [Catalog Page] Opened, once per action', () => {
    const { api, store } = setup();
    expect(api.calls).toHaveLength(0);
    store.dispatch(CatalogPageActions.opened());
    expect(api.calls).toHaveLength(1);
  });

  it('turns the response into [Catalog API] Products Loaded', () => {
    const { api, store, types, catalog } = setup();
    store.dispatch(CatalogPageActions.opened());
    expect(catalog().status).toBe('loading');
    api.respond(0, [headphones, stand]);
    expect(types).toEqual(['[Catalog Page] Opened', '[Catalog API] Products Loaded']);
    expect(catalog().products).toEqual([headphones, stand]);
    expect(catalog().status).toBe('loaded');
  });

  it('turns an error into [Catalog API] Products Load Failed with the error message', () => {
    const { api, store, types, catalog } = setup();
    store.dispatch(CatalogPageActions.opened());
    api.fail(0, new Error('Server unavailable'));
    expect(types).toEqual(['[Catalog Page] Opened', '[Catalog API] Products Load Failed']);
    expect(catalog().status).toBe('error');
    expect(catalog().error).toBe('Server unavailable');
  });

  it('keeps working after an error: the next Opened loads again', () => {
    const { api, store, catalog } = setup();
    store.dispatch(CatalogPageActions.opened());
    api.fail(0, new Error('Server unavailable'));
    store.dispatch(CatalogPageActions.opened());
    expect(api.calls).toHaveLength(2);
    api.respond(1, [stand]);
    expect(catalog().products).toEqual([stand]);
    expect(catalog().error).toBeNull();
  });

  it('ignores other actions', () => {
    const { api, store } = setup();
    store.dispatch(CatalogPageActions.categorySelected({ category: 'audio' }));
    expect(api.calls).toHaveLength(0);
  });
});

describe('CatalogPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const refresh = () => fixture.detectChanges();
    const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
    const items = () => [...el.querySelectorAll('li')].map((li) => li.textContent?.trim());
    return { ...ctx, el, refresh, text, items };
  }

  it('on creation dispatches only [Catalog Page] Opened, the request goes through the effect', () => {
    const { api, types } = render();
    expect(types).toEqual(['[Catalog Page] Opened']);
    expect(api.calls).toHaveLength(1);
  });

  it('without effects the page does not call the API by itself', () => {
    const api = new FakeCatalogApi();
    TestBed.configureTestingModule({
      providers: [provideStore(), provideState(catalogFeature), { provide: CatalogApi, useValue: api }],
    });
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    expect(api.calls).toHaveLength(0);
    expect(TestBed.inject(Store).selectSignal(catalogFeature.selectStatus)()).toBe('loading');
  });

  it('shows Loading… until the response, then the products', () => {
    const { api, refresh, text, items } = render();
    expect(text('loading')).toBe('Loading…');
    api.respond(0, [headphones, stand]);
    refresh();
    expect(text('loading')).toBeNull();
    expect(items()).toEqual(['Wireless headphones · 120', 'Laptop stand · 35']);
  });

  it('shows the error and Retry dispatches Opened again', () => {
    const { api, el, refresh, text, types, items } = render();
    api.fail(0, new Error('Server unavailable'));
    refresh();
    expect(text('error')).toBe('Failed to load: Server unavailable');
    const retry = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Retry');
    retry?.click();
    refresh();
    expect(types.filter((t) => t === '[Catalog Page] Opened')).toHaveLength(2);
    expect(text('loading')).toBe('Loading…');
    api.respond(1, [stand]);
    refresh();
    expect(items()).toEqual(['Laptop stand · 35']);
  });
});
