import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { PaymentsPageComponent } from '../../src/payments-page.component';
import { PaymentsTable } from '../../src/payments-table';

async function open(url: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: 'payments', component: PaymentsPageComponent }]), provideLocationMocks()],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url, PaymentsPageComponent);
  const router = TestBed.inject(Router);
  // In a real app bootstrap does this: the router starts listening to Back and Forward.
  router.setUpLocationChangeListener();
  const location = TestBed.inject(Location);
  const table = () => {
    const debug = harness.routeDebugElement;
    if (!debug) throw new Error('The payments page is not on screen');
    return debug.injector.get(PaymentsTable);
  };
  const ids = () => table().rows().map((payment) => payment.id);
  /** Waits for a navigation (including one started by Back) and renders the result. */
  const settle = async () => {
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  const back = async () => {
    location.back();
    // The router reacts to popstate in a macrotask: give it one before waiting for the navigation.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await settle();
  };
  const el = () => harness.routeNativeElement as HTMLElement;
  return { harness, router, table, ids, settle, back, el };
}

describe('PaymentsTable: reading the URL', () => {
  it('without params: page 1 of 5, newest payments first', async () => {
    const { table, ids } = await open('/payments');
    expect(table().page()).toBe(1);
    expect(table().pageCount()).toBe(5);
    expect(table().sort()).toBe('date');
    expect(table().dir()).toBe('desc');
    expect(ids()).toEqual([23, 22, 21, 20, 19]);
  });

  it('page, sort and dir come from the URL', async () => {
    const { table, ids } = await open('/payments?page=2&sort=amount&dir=asc');
    expect(table().page()).toBe(2);
    expect(ids()).toEqual([23, 1, 5, 9, 13]);
  });

  it('a page that is not a positive whole number is page 1; a page past the end is the last page', async () => {
    for (const page of ['abc', '0', '-2', '2.5']) {
      const { table } = await open(`/payments?page=${page}`);
      expect(table().page(), `page=${page}`).toBe(1);
      TestBed.resetTestingModule();
    }
    const { table, ids } = await open('/payments?page=99&sort=price');
    expect(table().page()).toBe(5);
    expect(table().sort()).toBe('date');
    expect(ids()).toEqual([3, 2, 1]);
  });
});

describe('PaymentsTable: history', () => {
  it('goToPage writes the page into the URL; page 1 is removed from it', async () => {
    const { router, table } = await open('/payments');
    await table().goToPage(3);
    expect(router.url).toBe('/payments?page=3');
    await table().goToPage(1);
    expect(router.url).toBe('/payments');
  });

  it('every page change is a history entry: Back goes through the pages one by one', async () => {
    const { router, table, back } = await open('/payments');
    await table().goToPage(2);
    await table().goToPage(3);
    await back();
    expect(router.url).toBe('/payments?page=2');
    expect(table().page()).toBe(2);
    await back();
    expect(table().page()).toBe(1);
  });

  it('sortBy resets the page in the same navigation: one Back returns the old page and sort', async () => {
    const { router, table, back } = await open('/payments');
    await table().goToPage(3);
    await table().sortBy('amount');
    expect(router.url).toBe('/payments?sort=amount');
    expect(table().page()).toBe(1);
    await back();
    expect(router.url).toBe('/payments?page=3');
    expect(table().sort()).toBe('date');
  });

  it('sortBy on the current column toggles the direction; desc and date are not written', async () => {
    const { router, table } = await open('/payments');
    await table().sortBy('amount');
    await table().sortBy('amount');
    expect(router.url).toBe('/payments?sort=amount&dir=asc');
    await table().sortBy('amount');
    expect(router.url).toBe('/payments?sort=amount');
    await table().sortBy('date');
    expect(router.url).toBe('/payments');
  });

  it('search replaces the history entry instead of adding one per keystroke and resets the page', async () => {
    const { router, table, back } = await open('/payments');
    await table().goToPage(2);
    await table().search('a');
    await table().search(' an ');
    expect(router.url).toBe('/payments?q=an');
    expect(table().pageCount()).toBe(2);
    await back();
    expect(router.url).toBe('/payments');
  });

  it('other params stay and an empty search removes q', async () => {
    const { router, table } = await open('/payments?ref=mail&q=anna');
    expect(table().pageCount()).toBe(1);
    await table().search('  ');
    expect(router.url).toBe('/payments?ref=mail');
  });
});

describe('PaymentsPageComponent', () => {
  it('Next and Prev move between pages, Prev is disabled on the first page', async () => {
    const { router, el, settle } = await open('/payments');
    const button = (id: string) => el().querySelector(`[data-testid="${id}"]`) as HTMLButtonElement;
    expect(button('prev').disabled).toBe(true);
    button('next').click();
    await settle();
    expect(router.url).toBe('/payments?page=2');
    expect(el().querySelector('[data-testid="page"]')?.textContent).toContain('Page 2 of 5');
    expect([...el().querySelectorAll('[data-testid="date"]')].map((td) => td.textContent)).toEqual([
      '2026-12-18',
      '2026-12-17',
      '2026-12-16',
      '2026-12-15',
      '2026-12-14',
    ]);
    button('prev').click();
    await settle();
    expect(router.url).toBe('/payments');
  });

  it('the sort buttons show an arrow on the current column and change the order', async () => {
    const { router, el, settle } = await open('/payments?page=4');
    const sortAmount = () => el().querySelector('[data-testid="sort-amount"]') as HTMLButtonElement;
    expect(el().querySelector('[data-testid="sort-date"]')?.textContent).toContain('Date ↓');
    sortAmount().click();
    await settle();
    sortAmount().click();
    await settle();
    expect(router.url).toBe('/payments?sort=amount&dir=asc');
    expect(sortAmount().textContent).toContain('Amount ↑');
    expect([...el().querySelectorAll('[data-testid="amount"]')].map((td) => td.textContent)).toEqual([
      '2900',
      '2900',
      '2900',
      '2900',
      '2900',
    ]);
  });
});
