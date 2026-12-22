import { TestBed } from '@angular/core/testing';
import { getState, patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';

import { CartPageComponent } from '../../src/cart-page.component';
import { CartStore } from '../../src/cart-store';
import { COURSES, type Course } from '../../src/courses';

function course(index: number): Course {
  const found = COURSES[index];
  if (!found) throw new Error(`No course #${index}`);
  return found;
}

const angular = course(0);
const rxjs = course(1);

function setup() {
  return TestBed.inject(CartStore);
}

describe('CartStore: state', () => {
  it('starts with an empty cart and no promo code', () => {
    const store = setup();
    expect(getState(store)).toEqual({ items: [], promoCode: null, promoError: null });
    expect(store.count()).toBe(0);
    expect(store.total()).toBe(0);
  });

  it('the state holds only items, promoCode and promoError: totals are computed, not stored', () => {
    const store = setup();
    store.add(angular);
    store.applyPromo('SPRING10');
    expect(getState(store)).toEqual({
      items: [{ courseId: 1, title: 'Angular Basics', price: 40, seats: 1 }],
      promoCode: 'SPRING10',
      promoError: null,
    });
  });

  it('totals follow the state even when the state is changed directly', () => {
    const store = setup();
    patchState(unprotected(store), {
      items: [{ courseId: 2, title: 'RxJS in Practice', price: 60, seats: 3 }],
      promoCode: 'TEAM25',
    });
    expect(store.count()).toBe(3);
    expect(store.subtotal()).toBe(180);
    expect(store.discount()).toBe(45);
    expect(store.total()).toBe(135);
  });

  it('every update creates a new items array and leaves the old one as it was', () => {
    const store = setup();
    store.add(angular);
    const before = store.items();
    store.add(rxjs);
    expect(store.items()).not.toBe(before);
    expect(before).toHaveLength(1);
    expect(store.items()).toHaveLength(2);
  });

  it('TestBed.inject returns the same store every time: one cart for the whole app', () => {
    expect(TestBed.inject(CartStore)).toBe(TestBed.inject(CartStore));
  });
});

describe('CartStore: methods', () => {
  it('add of the same course twice gives one line with 2 seats', () => {
    const store = setup();
    store.add(angular);
    store.add(angular);
    expect(store.items()).toEqual([{ courseId: 1, title: 'Angular Basics', price: 40, seats: 2 }]);
    expect(store.count()).toBe(2);
    expect(store.subtotal()).toBe(80);
  });

  it('different courses go to separate lines in the order they were added', () => {
    const store = setup();
    store.add(rxjs);
    store.add(angular);
    store.add(rxjs);
    expect(store.items().map((line) => [line.courseId, line.seats])).toEqual([
      [2, 2],
      [1, 1],
    ]);
  });

  it('setSeats changes the seats of a line, 0 or less removes the line', () => {
    const store = setup();
    store.add(angular);
    store.add(rxjs);
    store.setSeats(1, 4);
    expect(store.items()[0]?.seats).toBe(4);
    store.setSeats(2, 0);
    expect(store.items().map((line) => line.courseId)).toEqual([1]);
  });

  it('applyPromo trims and uppercases the code, the discount is rounded', () => {
    const store = setup();
    store.add(angular);
    store.add(rxjs);
    store.add(course(2));
    store.applyPromo('  spring10 ');
    expect(store.promoCode()).toBe('SPRING10');
    expect(store.subtotal()).toBe(150);
    expect(store.discount()).toBe(15);
    expect(store.total()).toBe(135);
  });

  it('an unknown code sets promoError and keeps the previous code; a valid code clears the error', () => {
    const store = setup();
    store.applyPromo('TEAM25');
    store.applyPromo('free');
    expect(store.promoError()).toBe('Unknown promo code: FREE');
    expect(store.promoCode()).toBe('TEAM25');
    store.applyPromo('spring10');
    expect(store.promoError()).toBeNull();
  });

  it('remove and clear', () => {
    const store = setup();
    store.add(angular);
    store.add(rxjs);
    store.applyPromo('TEAM25');
    store.remove(1);
    expect(store.items().map((line) => line.courseId)).toEqual([2]);
    store.clear();
    expect(getState(store)).toEqual({ items: [], promoCode: null, promoError: null });
  });
});

describe('CartPageComponent', () => {
  function render() {
    const store = setup();
    const fixture = TestBed.createComponent(CartPageComponent);
    const el = fixture.nativeElement as HTMLElement;
    const text = (id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
    const lines = () => [...el.querySelectorAll('[data-testid="line"]')].map((node) => node.textContent?.trim());
    return { store, fixture, el, text, lines };
  }

  it('shows the lines and totals of the same CartStore the rest of the app uses', () => {
    const { store, fixture, text, lines } = render();
    store.add(angular);
    store.add(angular);
    store.add(rxjs);
    fixture.detectChanges();
    expect(lines()).toEqual(['Angular Basics × 2', 'RxJS in Practice × 1']);
    expect(text('count')).toBe('Seats: 3');
    expect(text('total')).toBe('Total: 140');
  });

  it('Remove removes the line, Apply applies the promo code from the input', () => {
    const { store, fixture, el, text, lines } = render();
    store.add(angular);
    store.add(rxjs);
    fixture.detectChanges();
    const removeButtons = [...el.querySelectorAll('li button')] as HTMLButtonElement[];
    removeButtons[0]?.click();
    fixture.detectChanges();
    expect(lines()).toEqual(['RxJS in Practice × 1']);

    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'nope';
    const apply = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Apply');
    apply?.click();
    fixture.detectChanges();
    expect(text('promo-error')).toBe('Unknown promo code: NOPE');
    expect(store.promoError()).toBe('Unknown promo code: NOPE');
  });
});
