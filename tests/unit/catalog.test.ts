import { TestBed } from '@angular/core/testing';
import { Store, provideState, provideStore } from '@ngrx/store';

import { CatalogApiActions, CatalogPageActions } from '../../src/catalog.actions';
import { catalogFeature } from '../../src/catalog.feature';
import { initialCatalogState, type CatalogState, type Product } from '../../src/catalog.models';

const headphones: Product = { id: 1, title: 'Wireless headphones', category: 'audio', price: 120 };
const laptop: Product = { id: 2, title: 'Laptop 14"', category: 'laptops', price: 1400 };
const speaker: Product = { id: 3, title: 'Desk speaker', category: 'audio', price: 80 };
const stand: Product = { id: 4, title: 'Laptop stand', category: 'accessories', price: 35 };

function setup() {
  TestBed.configureTestingModule({ providers: [provideStore(), provideState(catalogFeature)] });
  const store = TestBed.inject(Store);
  const catalog = store.selectSignal(catalogFeature.selectCatalogState);
  const visible = store.selectSignal(catalogFeature.selectVisibleProducts);
  return { store, catalog, visible };
}

describe('Catalog actions', () => {
  it('page actions have the [Catalog Page] source', () => {
    expect(CatalogPageActions.opened()).toEqual({ type: '[Catalog Page] Opened' });
    expect(CatalogPageActions.categorySelected({ category: 'audio' })).toEqual({
      type: '[Catalog Page] Category Selected',
      category: 'audio',
    });
  });

  it('API actions have the [Catalog API] source and carry their payload', () => {
    expect(CatalogApiActions.productsLoaded({ products: [laptop] })).toEqual({
      type: '[Catalog API] Products Loaded',
      products: [laptop],
    });
    expect(CatalogApiActions.productsLoadFailed({ error: 'Server unavailable' })).toEqual({
      type: '[Catalog API] Products Load Failed',
      error: 'Server unavailable',
    });
  });

  it('every action has its own type', () => {
    const types = [
      CatalogPageActions.opened.type,
      CatalogPageActions.categorySelected.type,
      CatalogApiActions.productsLoaded.type,
      CatalogApiActions.productsLoadFailed.type,
    ];
    expect(new Set(types).size).toBe(4);
  });
});

describe('catalog feature in the Store', () => {
  it('the state lives under the catalog key and starts with the initial values', () => {
    const { store } = setup();
    expect(store.selectSignal((state) => state)()).toEqual({
      catalog: { products: [], selectedCategory: 'all', status: 'idle', error: null },
    });
  });

  it('Opened switches status to loading and clears the previous error', () => {
    const { store, catalog } = setup();
    store.dispatch(CatalogApiActions.productsLoadFailed({ error: 'Server unavailable' }));
    store.dispatch(CatalogPageActions.opened());
    expect(catalog().status).toBe('loading');
    expect(catalog().error).toBeNull();
  });

  it('Products Loaded stores the products and sets status loaded', () => {
    const { store, catalog } = setup();
    store.dispatch(CatalogPageActions.opened());
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones, laptop] }));
    expect(catalog().products).toEqual([headphones, laptop]);
    expect(catalog().status).toBe('loaded');
  });

  it('a second Products Loaded replaces the list instead of appending to it', () => {
    const { store, catalog } = setup();
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones, laptop] }));
    store.dispatch(CatalogApiActions.productsLoaded({ products: [speaker] }));
    expect(catalog().products).toEqual([speaker]);
  });

  it('Products Load Failed keeps the products already shown and stores the error', () => {
    const { store, catalog } = setup();
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones] }));
    store.dispatch(CatalogPageActions.opened());
    store.dispatch(CatalogApiActions.productsLoadFailed({ error: 'Server unavailable' }));
    expect(catalog().status).toBe('error');
    expect(catalog().error).toBe('Server unavailable');
    expect(catalog().products).toEqual([headphones]);
  });

  it('Category Selected changes the category, selectVisibleProducts filters by it', () => {
    const { store, catalog, visible } = setup();
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones, laptop, speaker, stand] }));
    store.dispatch(CatalogPageActions.categorySelected({ category: 'audio' }));
    expect(catalog().selectedCategory).toBe('audio');
    expect(visible()).toEqual([headphones, speaker]);
  });

  it('switching back to all shows every product again, the list in the state is not cut', () => {
    const { store, catalog, visible } = setup();
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones, laptop, speaker, stand] }));
    store.dispatch(CatalogPageActions.categorySelected({ category: 'laptops' }));
    expect(visible()).toEqual([laptop]);
    store.dispatch(CatalogPageActions.categorySelected({ category: 'all' }));
    expect(visible()).toEqual([headphones, laptop, speaker, stand]);
    expect(catalog().products).toHaveLength(4);
  });

  it('products loaded after the category was picked are filtered too', () => {
    const { store, visible } = setup();
    store.dispatch(CatalogPageActions.categorySelected({ category: 'accessories' }));
    store.dispatch(CatalogApiActions.productsLoaded({ products: [headphones, stand] }));
    expect(visible()).toEqual([stand]);
  });
});

describe('catalog reducer', () => {
  const reduce = catalogFeature.reducer;

  it('returns a new state object and leaves the old one untouched', () => {
    const before: CatalogState = { ...initialCatalogState, products: [headphones] };
    const snapshot = structuredClone(before);
    const after = reduce(before, CatalogApiActions.productsLoaded({ products: [laptop] }));
    expect(after).not.toBe(before);
    expect(before).toEqual(snapshot);
  });

  it('an action of another feature returns the same state object', () => {
    const state: CatalogState = { ...initialCatalogState, products: [headphones] };
    expect(reduce(state, { type: '[Cart] Item Added' })).toBe(state);
  });
});
