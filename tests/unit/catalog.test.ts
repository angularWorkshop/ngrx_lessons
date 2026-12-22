import { TestBed } from '@angular/core/testing';
import { Store, provideStore } from '@ngxs/store';
import type { Observable } from 'rxjs';

import { AddToCart, LoadCatalog } from '../../src/catalog.actions';
import { CatalogPageComponent } from '../../src/catalog-page.component';
import { CatalogState, type CatalogStateModel } from '../../src/catalog.state';
import { ProductsApi } from '../../src/products-api';
import { FakeProductsApi, PRODUCTS } from './fake-api';

function setup() {
  const api = new FakeProductsApi();
  TestBed.configureTestingModule({
    providers: [provideStore([CatalogState]), { provide: ProductsApi, useValue: api }],
  });
  const store = TestBed.inject(Store);
  const catalog = () => store.snapshot().catalog as CatalogStateModel;
  return { api, store, catalog };
}

/** Subscribes to the result of dispatch and records how it ended. */
function watch(result: Observable<void>) {
  const outcome = { completed: false, error: null as Error | null };
  result.subscribe({ complete: () => (outcome.completed = true), error: (e: Error) => (outcome.error = e) });
  return outcome;
}

describe('CatalogState: LoadCatalog', () => {
  it('sets status "loading" and asks the API once', () => {
    const { api, store, catalog } = setup();
    store.dispatch(new LoadCatalog());
    expect(catalog().status).toBe('loading');
    expect(api.loads).toHaveLength(1);
  });

  it('a response sets the products and status "loaded"', () => {
    const { api, store, catalog } = setup();
    store.dispatch(new LoadCatalog());
    api.respond(0, PRODUCTS);
    expect(catalog().products).toEqual(PRODUCTS);
    expect(catalog().status).toBe('loaded');
  });

  it('an error sets status "error" and the message, the products of the last load stay', () => {
    const { api, store, catalog } = setup();
    store.dispatch(new LoadCatalog());
    api.respond(0, PRODUCTS);
    store.dispatch(new LoadCatalog());
    api.failLoad(1, new Error('Server unavailable'));
    expect(catalog().status).toBe('error');
    expect(catalog().error).toBe('Server unavailable');
    expect(catalog().products).toEqual(PRODUCTS);
  });

  it('a new load clears the previous error', () => {
    const { api, store, catalog } = setup();
    store.dispatch(new LoadCatalog());
    api.failLoad(0, new Error('Server unavailable'));
    store.dispatch(new LoadCatalog());
    expect(catalog().error).toBeNull();
  });

  it('dispatch completes only when the response has arrived', () => {
    const { api, store } = setup();
    const outcome = watch(store.dispatch(new LoadCatalog()));
    expect(outcome.completed).toBe(false);
    api.respond(0, PRODUCTS);
    expect(outcome.completed).toBe(true);
  });

  it('a failed load is not an error for the caller: it goes into the state', () => {
    const { api, store } = setup();
    const outcome = watch(store.dispatch(new LoadCatalog()));
    api.failLoad(0, new Error('Server unavailable'));
    expect(outcome.error).toBeNull();
    expect(outcome.completed).toBe(true);
  });
});

describe('CatalogState: AddToCart', () => {
  it('the cart changes only after the API confirms, then dispatch completes', () => {
    const { api, store, catalog } = setup();
    const outcome = watch(store.dispatch(new AddToCart(2)));
    expect(api.adds[0]?.productId).toBe(2);
    expect(catalog().cart).toEqual([]);
    expect(outcome.completed).toBe(false);
    api.confirmAdd(0);
    expect(catalog().cart).toEqual([2]);
    expect(outcome.completed).toBe(true);
  });

  it('two additions in flight both end up in the cart, whatever order they are confirmed in', () => {
    const { api, store, catalog } = setup();
    store.dispatch(new AddToCart(1));
    store.dispatch(new AddToCart(2));
    api.confirmAdd(1);
    api.confirmAdd(0);
    expect([...catalog().cart].sort()).toEqual([1, 2]);
  });

  it('a failed addition reaches the caller as an error and leaves the cart as it was', () => {
    const { api, store, catalog } = setup();
    const outcome = watch(store.dispatch(new AddToCart(3)));
    api.failAdd(0, new Error('Out of stock'));
    expect(outcome.error?.message).toBe('Out of stock');
    expect(catalog().cart).toEqual([]);
  });
});

describe('CatalogPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = (id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim() ?? null;
    const addButtons = () => [...el.querySelectorAll('li button')] as HTMLButtonElement[];
    return { ...ctx, fixture, el, text, addButtons };
  }

  it('loads the catalog on start: Loading… first, then the list', () => {
    const { api, fixture, el, text } = render();
    expect(text('loading')).toBe('Loading…');
    api.respond(0, PRODUCTS);
    fixture.detectChanges();
    expect(text('loading')).toBeNull();
    expect([...el.querySelectorAll('li span')].map((s) => s.textContent)).toEqual(['Wireless headphones', 'Bluetooth speaker', 'Action camera']);
  });

  it('shows the load error and Retry loads again', () => {
    const { api, fixture, el, text } = render();
    api.failLoad(0, new Error('Server unavailable'));
    fixture.detectChanges();
    expect(text('error')).toBe('Failed to load: Server unavailable');
    (el.querySelector('[data-testid="retry"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(api.loads).toHaveLength(2);
    expect(text('loading')).toBe('Loading…');
  });

  it('Add to cart: the button is disabled while the request runs, then "Added to cart" and the counter', () => {
    const { api, fixture, text, addButtons } = render();
    api.respond(0, PRODUCTS);
    fixture.detectChanges();
    addButtons()[1]?.click();
    fixture.detectChanges();
    expect(addButtons()[1]?.disabled).toBe(true);
    api.confirmAdd(0);
    fixture.detectChanges();
    expect(addButtons()[1]?.disabled).toBe(false);
    expect(text('notice')).toBe('Added to cart');
    expect(text('cart')).toBe('Cart: 1');
  });

  it('a failed addition shows "Could not add: …" and unlocks the button', () => {
    const { api, fixture, text, addButtons } = render();
    api.respond(0, PRODUCTS);
    fixture.detectChanges();
    addButtons()[0]?.click();
    api.failAdd(0, new Error('Out of stock'));
    fixture.detectChanges();
    expect(text('notice')).toBe('Could not add: Out of stock');
    expect(text('cart')).toBe('Cart: 0');
    expect(addButtons()[0]?.disabled).toBe(false);
  });
});
