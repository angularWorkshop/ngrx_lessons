import { TestBed } from '@angular/core/testing';
import { type Action, ScannedActionsSubject, Store, provideState, provideStore } from '@ngrx/store';

import { CartPageActions } from '../../src/cart.actions';
import { cartFeature } from '../../src/cart.feature';
import { CartPageComponent } from '../../src/cart-page.component';
import { PRODUCTS, type Product } from '../../src/cart.models';

const [headphones, hub, stand] = PRODUCTS as [Product, Product, Product];

const reduce = cartFeature.reducer;
type State = ReturnType<typeof reduce>;

function stateAfter(...actions: Action[]): State {
  return actions.reduce<State>((state, action) => reduce(state, action), reduce(undefined, { type: '@@init' }));
}

describe('cart reducer', () => {
  it('a new product is appended with quantity 1, the old state is left as it was', () => {
    const before = stateAfter(CartPageActions.itemAdded({ product: headphones }));
    const snapshot = structuredClone(before);
    const after = reduce(before, CartPageActions.itemAdded({ product: hub }));
    expect(after.items.map((item) => [item.title, item.quantity])).toEqual([
      ['Wireless headphones', 1],
      ['USB-C hub', 1],
    ]);
    expect(before).toEqual(snapshot);
  });

  it('adding the same product again raises the quantity in a new item object, the old item is not changed', () => {
    const before = stateAfter(CartPageActions.itemAdded({ product: headphones }));
    const oldItem = before.items[0];
    const after = reduce(before, CartPageActions.itemAdded({ product: headphones }));
    expect(after.items).toHaveLength(1);
    expect(after.items[0]?.quantity).toBe(2);
    expect(oldItem?.quantity).toBe(1);
    expect(after.items[0]).not.toBe(oldItem);
  });

  it('Item Removed builds a new array and leaves the old state as it was', () => {
    const before = stateAfter(
      CartPageActions.itemAdded({ product: headphones }),
      CartPageActions.itemAdded({ product: hub }),
    );
    const oldItems = before.items;
    const after = reduce(before, CartPageActions.itemRemoved({ productId: headphones.id }));
    expect(after.items.map((item) => item.title)).toEqual(['USB-C hub']);
    expect(oldItems.map((item) => item.title)).toEqual(['Wireless headphones', 'USB-C hub']);
    expect(after.items).not.toBe(oldItems);
  });

  it('Quantity Changed replaces only the changed item, the other items keep their references', () => {
    const before = stateAfter(
      CartPageActions.itemAdded({ product: headphones }),
      CartPageActions.itemAdded({ product: hub }),
    );
    const [oldHeadphones, oldHub] = before.items;
    const after = reduce(before, CartPageActions.quantityChanged({ productId: hub.id, quantity: 3 }));
    expect(after.items[1]?.quantity).toBe(3);
    expect(oldHub?.quantity).toBe(1);
    expect(after.items[1]).not.toBe(oldHub);
    expect(after.items[0]).toBe(oldHeadphones);
  });

  it('Quantity Changed to 0 removes the item', () => {
    const before = stateAfter(CartPageActions.itemAdded({ product: headphones }), CartPageActions.itemAdded({ product: hub }));
    const after = reduce(before, CartPageActions.quantityChanged({ productId: headphones.id, quantity: 0 }));
    expect(after.items.map((item) => item.title)).toEqual(['USB-C hub']);
  });

  it('an action of another feature returns the same state object', () => {
    const state = stateAfter(CartPageActions.itemAdded({ product: stand }));
    expect(reduce(state, { type: '[Catalog Page] Opened' })).toBe(state);
  });
});

describe('cart feature in the Store', () => {
  function setup() {
    TestBed.configureTestingModule({ providers: [provideStore(), provideState(cartFeature)] });
    return TestBed.inject(Store);
  }

  it('the cart state holds only the items, with nothing computed stored next to them', () => {
    const store = setup();
    expect(store.selectSignal(cartFeature.selectCartState)()).toEqual({ items: [] });
  });

  it('selectTotal and selectCount follow the items after every action, with no extra actions', () => {
    const store = setup();
    const total = store.selectSignal(cartFeature.selectTotal);
    const count = store.selectSignal(cartFeature.selectCount);
    store.dispatch(CartPageActions.itemAdded({ product: headphones }));
    store.dispatch(CartPageActions.itemAdded({ product: stand }));
    store.dispatch(CartPageActions.quantityChanged({ productId: stand.id, quantity: 2 }));
    expect(total()).toBe(190);
    expect(count()).toBe(3);
    store.dispatch(CartPageActions.itemRemoved({ productId: headphones.id }));
    expect(total()).toBe(70);
  });
});

describe('CartPageComponent', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideStore(), provideState(cartFeature)] });
    const fixture = TestBed.createComponent(CartPageComponent);
    fixture.detectChanges();
    const dispatched: string[] = [];
    TestBed.inject(ScannedActionsSubject).subscribe((action) => {
      if (action.type.startsWith('[')) dispatched.push(action.type);
    });
    const el = fixture.nativeElement as HTMLElement;
    const click = (text: string, index = 0) => {
      const buttons = [...el.querySelectorAll('button')].filter((b) => b.textContent?.trim() === text);
      const button = buttons[index];
      if (!button) throw new Error(`No button "${text}" #${index + 1} on the page`);
      button.click();
      fixture.detectChanges();
    };
    const rows = () => [...el.querySelectorAll('[data-testid="cart-item"]')].map((row) => row.textContent?.trim());
    const total = () => el.querySelector('[data-testid="total"]')?.textContent?.trim();
    return { dispatched, click, rows, total };
  }

  it('Add dispatches exactly one action, [Cart Page] Item Added', () => {
    const { dispatched, click } = render();
    click('Add Wireless headphones');
    expect(dispatched).toEqual(['[Cart Page] Item Added']);
  });

  it('adding the same product twice shows one row with × 2 and the total', () => {
    const { click, rows, total } = render();
    click('Add Wireless headphones');
    click('Add Wireless headphones');
    click('Add USB-C hub');
    expect(rows()).toEqual(['Wireless headphones × 2', 'USB-C hub × 1']);
    expect(total()).toBe('Total: 285');
  });

  it('+1 and Remove change the row and the total, one action per click', () => {
    const { dispatched, click, rows, total } = render();
    click('Add USB-C hub');
    click('Add Laptop stand');
    click('+1', 1);
    click('Remove', 0);
    expect(rows()).toEqual(['Laptop stand × 2']);
    expect(total()).toBe('Total: 70');
    expect(dispatched).toEqual([
      '[Cart Page] Item Added',
      '[Cart Page] Item Added',
      '[Cart Page] Quantity Changed',
      '[Cart Page] Item Removed',
    ]);
  });

  it('Clear cart dispatches one [Cart Page] Cleared action and empties the list', () => {
    const { dispatched, click, rows, total } = render();
    click('Add Wireless headphones');
    click('Add USB-C hub');
    click('Add Laptop stand');
    dispatched.length = 0;
    click('Clear cart');
    expect(dispatched).toEqual(['[Cart Page] Cleared']);
    expect(rows()).toEqual([]);
    expect(total()).toBe('Total: 0');
  });
});
