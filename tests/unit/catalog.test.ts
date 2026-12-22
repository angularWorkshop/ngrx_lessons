import { TestBed } from '@angular/core/testing';
import { Store, provideStore } from '@ngxs/store';

import { CatalogLoadFailed, CatalogLoaded, LoadCatalog, SelectCategory, SelectProduct } from '../../src/catalog.actions';
import { CatalogPageComponent } from '../../src/catalog-page.component';
import { CatalogState, type CatalogStateModel } from '../../src/catalog.state';
import { ProductsApi } from '../../src/products-api';
import { FakeProductsApi, PRODUCTS, flush } from './fake-api';

function setup() {
  const api = new FakeProductsApi();
  TestBed.configureTestingModule({
    providers: [provideStore([CatalogState]), { provide: ProductsApi, useValue: api }],
  });
  const store = TestBed.inject(Store);
  const catalog = () => store.snapshot().catalog as CatalogStateModel;
  return { api, store, catalog };
}

const titles = (products: { title: string }[]) => products.map((p) => p.title);

describe('CatalogState: actions', () => {
  it('starts empty under the name "catalog"', () => {
    const { catalog } = setup();
    expect(catalog()).toEqual({ products: [], category: 'all', selectedId: null, loading: false, error: null });
  });

  it('every action has its own type', () => {
    const types = [LoadCatalog, CatalogLoaded, CatalogLoadFailed, SelectCategory, SelectProduct].map((a) => a.type);
    expect(types.every((t) => typeof t === 'string' && t.length > 0)).toBe(true);
    expect(new Set(types).size).toBe(5);
  });

  it('LoadCatalog turns loading on and clears the previous error', () => {
    const { store, catalog } = setup();
    store.dispatch(new CatalogLoadFailed('Server unavailable'));
    store.dispatch(new LoadCatalog());
    expect(catalog().loading).toBe(true);
    expect(catalog().error).toBeNull();
  });

  it('CatalogLoaded stores the products and turns loading off', () => {
    const { store, catalog } = setup();
    store.dispatch(new LoadCatalog());
    store.dispatch(new CatalogLoaded(PRODUCTS));
    expect(catalog().products).toEqual(PRODUCTS);
    expect(catalog().loading).toBe(false);
  });

  it('CatalogLoadFailed keeps the products already on screen', () => {
    const { store, catalog } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    store.dispatch(new LoadCatalog());
    store.dispatch(new CatalogLoadFailed('Server unavailable'));
    expect(catalog().error).toBe('Server unavailable');
    expect(catalog().loading).toBe(false);
    expect(catalog().products).toEqual(PRODUCTS);
  });

  it('SelectCategory filters visibleProducts, "all" shows everything', () => {
    const { store } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    store.dispatch(new SelectCategory('audio'));
    expect(titles(store.selectSnapshot(CatalogState.visibleProducts))).toEqual(['Wireless headphones', 'Bluetooth speaker']);
    store.dispatch(new SelectCategory('all'));
    expect(store.selectSnapshot(CatalogState.visibleProducts)).toHaveLength(4);
  });

  it('SelectProduct sets selectedProduct, null or an unknown id gives null', () => {
    const { store } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    store.dispatch(new SelectProduct(3));
    expect(store.selectSnapshot(CatalogState.selectedProduct)?.title).toBe('Action camera');
    store.dispatch(new SelectProduct(99));
    expect(store.selectSnapshot(CatalogState.selectedProduct)).toBeNull();
    store.dispatch(new SelectProduct(null));
    expect(store.selectSnapshot(CatalogState.selectedProduct)).toBeNull();
  });

  it('SelectCategory keeps the selection inside the category and drops it outside', () => {
    const { store, catalog } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    store.dispatch(new SelectProduct(1));
    store.dispatch(new SelectCategory('audio'));
    expect(catalog().selectedId).toBe(1);
    store.dispatch(new SelectCategory('video'));
    expect(catalog().selectedId).toBeNull();
  });

  it('one action runs only its own handler', () => {
    const { store, catalog } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    store.dispatch(new SelectCategory('video'));
    store.dispatch(new SelectProduct(3));
    expect(catalog().category).toBe('video');
    expect(catalog().selectedId).toBe(3);
  });

  it('a handler creates a new state object and leaves the old snapshot as it was', () => {
    const { store, catalog } = setup();
    store.dispatch(new CatalogLoaded(PRODUCTS));
    const before = catalog();
    store.dispatch(new SelectProduct(2));
    const after = catalog();
    expect(after).not.toBe(before);
    expect(before.selectedId).toBeNull();
    expect(after.products).toBe(before.products);
  });
});

describe('CatalogPageComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    const click = (button: Element | null) => {
      if (!button) throw new Error('Button not found');
      (button as HTMLButtonElement).click();
      fixture.detectChanges();
    };
    const items = () => [...el.querySelectorAll('li')].map((li) => li.textContent?.trim());
    return { ...ctx, el, refresh, click, items };
  }

  it('loads the catalog once on start: Loading… first, then the list', async () => {
    const { api, el, refresh, items } = render();
    expect(api.calls).toBe(1);
    expect(el.querySelector('[data-testid="loading"]')?.textContent).toContain('Loading…');
    await api.resolve(PRODUCTS);
    await refresh();
    expect(el.querySelector('[data-testid="loading"]')).toBeNull();
    expect(items()).toEqual(['Wireless headphones', 'Bluetooth speaker', 'Action camera', 'USB-C hub']);
  });

  it('shows the error text when loading fails', async () => {
    const { api, el, refresh } = render();
    await api.reject(new Error('Server unavailable'));
    await refresh();
    expect(el.querySelector('[data-testid="error"]')?.textContent).toContain('Failed to load: Server unavailable');
    expect(el.querySelector('[data-testid="loading"]')).toBeNull();
  });

  it('a category button filters the list, a product button opens its details', async () => {
    const { api, el, refresh, click, items } = render();
    await api.resolve(PRODUCTS);
    await refresh();
    click(el.querySelector('[data-category="video"]'));
    expect(items()).toEqual(['Action camera']);
    click(el.querySelector('li button'));
    expect(el.querySelector('[data-testid="details"]')?.textContent).toContain('Action camera');
  });
});
