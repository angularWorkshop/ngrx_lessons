import { isSignal, isWritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CartStore } from '../../src/cart-store';
import { PRODUCTS, type Product } from '../../src/products';
import { ShopPageComponent } from '../../src/shop-page.component';

function product(id: number): Product {
  const found = PRODUCTS.find((p) => p.id === id);
  if (!found) throw new Error(`No product ${id}`);
  return found;
}
const cable = product(1);
const stand = product(2);

function setup() {
  return TestBed.inject(CartStore);
}

describe('CartStore: state is closed, changes go through methods', () => {
  it('exposes lines, error and count as signals, and none of its public fields is a writable signal', () => {
    const cart = setup();
    expect(isSignal(cart.lines)).toBe(true);
    expect(isSignal(cart.error)).toBe(true);
    expect(isSignal(cart.count)).toBe(true);
    const writable = Object.entries(cart)
      .filter(([key, value]) => !key.startsWith('_') && isWritableSignal(value))
      .map(([key]) => key);
    expect(writable).toEqual([]);
    expect('set' in cart.lines).toBe(false);
  });

  it('add puts a product into the cart once and increases its quantity on the next add', () => {
    const cart = setup();
    cart.add(cable);
    cart.add(stand);
    cart.add(cable);
    expect(cart.lines()).toEqual([
      { productId: 1, title: 'USB-C cable', quantity: 2 },
      { productId: 2, title: 'Laptop stand', quantity: 1 },
    ]);
    expect(cart.count()).toBe(3);
    expect(cart.quantityOf(1)).toBe(2);
    expect(cart.quantityOf(3)).toBe(0);
  });

  it('add stops at the stock and reports it; the next successful change clears the error', () => {
    const cart = setup();
    cart.add(stand);
    cart.add(stand);
    cart.add(stand);
    expect(cart.quantityOf(2)).toBe(2);
    expect(cart.error()).toBe('Only 2 left in stock');
    cart.add(cable);
    expect(cart.error()).toBeNull();
  });

  it('setQuantity rounds down, caps at the stock with an error, removes the line at 0 and ignores NaN', () => {
    const cart = setup();
    cart.add(cable);
    cart.setQuantity(1, 3.7);
    expect(cart.quantityOf(1)).toBe(3);
    cart.setQuantity(1, 9);
    expect(cart.quantityOf(1)).toBe(5);
    expect(cart.error()).toBe('Only 5 left in stock');
    cart.setQuantity(1, Number.NaN);
    expect(cart.quantityOf(1)).toBe(5);
    cart.setQuantity(1, 0);
    expect(cart.lines()).toEqual([]);
    expect(cart.error()).toBeNull();
  });

  it('setQuantity for a product that is not in the cart changes nothing', () => {
    const cart = setup();
    cart.setQuantity(3, 1);
    expect(cart.lines()).toEqual([]);
  });

  it('every change gives a new lines array and leaves old lines untouched', () => {
    const cart = setup();
    cart.add(cable);
    const before = cart.lines();
    cart.add(cable);
    expect(cart.lines()).not.toBe(before);
    expect(before).toEqual([{ productId: 1, title: 'USB-C cable', quantity: 1 }]);
  });

  it('remove and clear empty the cart and the error', () => {
    const cart = setup();
    cart.add(cable);
    cart.add(stand);
    cart.remove(1);
    expect(cart.lines().map((line) => line.productId)).toEqual([2]);
    cart.setQuantity(2, 10);
    cart.clear();
    expect(cart.lines()).toEqual([]);
    expect(cart.error()).toBeNull();
    expect(cart.count()).toBe(0);
  });
});

describe('ShopPageComponent: the list and the panel work through the store', () => {
  function render() {
    const fixture = TestBed.createComponent(ShopPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
    const text = (testId: string) => find(testId)?.textContent?.trim() ?? null;
    const click = (testId: string) => {
      const button = find(testId);
      if (!button) throw new Error(`No element with data-testid="${testId}"`);
      button.click();
      fixture.detectChanges();
    };
    const type = (testId: string, value: string) => {
      const input = find<HTMLInputElement>(testId);
      if (!input) throw new Error(`No input with data-testid="${testId}"`);
      input.value = value;
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      return input;
    };
    const lines = () => [...el.querySelectorAll('[data-testid="line"]')].map((li) => li.textContent?.replace('Remove', '').trim());
    return { find, text, click, type, lines };
  }

  it('Add to cart twice gives one line with quantity 2 in the panel', () => {
    const page = render();
    page.click('add-1');
    page.click('add-1');
    expect(page.lines()).toEqual(['USB-C cable']);
    expect(page.find<HTMLInputElement>('qty-1')?.value).toBe('2');
    expect(page.text('in-cart-1')).toBe('In cart: 2');
    expect(page.text('count')).toBe('Items: 2');
  });

  it('the Add button is disabled when the cart holds the whole stock', () => {
    const page = render();
    page.click('add-3');
    expect(page.find<HTMLButtonElement>('add-3')?.disabled).toBe(true);
    expect(page.find<HTMLButtonElement>('add-2')?.disabled).toBe(false);
  });

  it('a quantity above the stock in the panel is capped, the input shows the real quantity and the error appears', () => {
    const page = render();
    page.click('add-2');
    page.click('add-2');
    const input = page.type('qty-2', '7');
    expect(input.value).toBe('2');
    expect(page.text('in-cart-2')).toBe('In cart: 2');
    expect(page.text('cart-error')).toBe('Only 2 left in stock');
  });

  it('quantity 0 removes the line; Remove and Clear cart empty the panel', () => {
    const page = render();
    page.click('add-1');
    page.click('add-2');
    page.click('add-3');
    page.type('qty-1', '0');
    expect(page.lines()).toEqual(['Laptop stand', 'Webcam']);
    expect(page.text('in-cart-1')).toBe('In cart: 0');
    page.click('remove-2');
    expect(page.lines()).toEqual(['Webcam']);
    page.click('clear');
    expect(page.lines()).toEqual([]);
    expect(page.text('count')).toBe('Items: 0');
  });
});
