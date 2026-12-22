import { TestBed } from '@angular/core/testing';
import { type Action, ScannedActionsSubject, State, Store, provideState, provideStore } from '@ngrx/store';

import { TicketsApiActions, TicketsPageActions } from '../../src/tickets.actions';
import { ticketsFeature } from '../../src/tickets.feature';
import type { Ticket } from '../../src/tickets.models';
import { TicketsPageComponent } from '../../src/tickets-page.component';
import { selectTicketsView } from '../../src/tickets.selectors';

const tickets: Ticket[] = [
  { id: 101, title: 'Cannot open lesson 3', status: 'open' },
  { id: 102, title: 'Refund for the RxJS course', status: 'closed' },
  { id: 103, title: 'Video does not load', status: 'open' },
];

function setup() {
  TestBed.configureTestingModule({ providers: [provideStore(), provideState(ticketsFeature)] });
  const store = TestBed.inject(Store);
  store.dispatch(TicketsApiActions.ticketsLoaded({ tickets }));
  return { store };
}

describe('selectTicketsView', () => {
  it('returns the filter, the visible tickets and the counts of every status', () => {
    const { store } = setup();
    store.dispatch(TicketsPageActions.filterChanged({ filter: 'open' }));
    const view = store.selectSignal(selectTicketsView)();
    expect(view.filter).toBe('open');
    expect(view.visible.map((t) => t.id)).toEqual([101, 103]);
    expect(view.counts).toEqual({ all: 3, open: 2, closed: 1 });
  });

  it('choosing the active filter again keeps the same view object', () => {
    const { store } = setup();
    const view = store.selectSignal(selectTicketsView);
    const before = view();
    store.dispatch(TicketsPageActions.filterChanged({ filter: 'all' }));
    expect(view()).toBe(before);
  });
});

describe('TicketsPageComponent', () => {
  function render() {
    const ctx = setup();
    const observersBefore = TestBed.inject(State).observers.length;
    const fixture = TestBed.createComponent(TicketsPageComponent);
    fixture.detectChanges();
    const dispatched: Action[] = [];
    TestBed.inject(ScannedActionsSubject).subscribe((action) => {
      if (action.type.startsWith('[')) dispatched.push(action);
    });
    const el = fixture.nativeElement as HTMLElement;
    const refresh = () => fixture.detectChanges();
    const rows = () => [...el.querySelectorAll('[data-testid="ticket"]')].map((row) => row.textContent?.trim());
    const tabs = () => [...el.querySelectorAll('nav button')] as HTMLButtonElement[];
    const tab = (label: string) => {
      const found = tabs().find((b) => b.textContent?.trim().startsWith(label));
      if (!found) throw new Error(`No tab "${label}"`);
      return found;
    };
    const closeButtons = () => [...el.querySelectorAll('li button')] as HTMLButtonElement[];
    return { ...ctx, fixture, el, dispatched, refresh, rows, tabs, tab, closeButtons, observersBefore };
  }

  it('shows every ticket and a tab per filter with its count', () => {
    const { rows, tabs } = render();
    expect(rows()).toEqual([
      '#101 Cannot open lesson 3 · open',
      '#102 Refund for the RxJS course · closed',
      '#103 Video does not load · open',
    ]);
    expect(tabs().map((b) => b.textContent?.trim())).toEqual(['All (3)', 'Open (2)', 'Closed (1)']);
  });

  it('a tab click dispatches one Filter Changed action and the filter lives in the Store', () => {
    const { store, dispatched, refresh, rows, tab } = render();
    tab('Closed').click();
    refresh();
    expect(dispatched).toEqual([{ type: '[Tickets Page] Filter Changed', filter: 'closed' }]);
    expect(store.selectSignal(ticketsFeature.selectFilter)()).toBe('closed');
    expect(rows()).toEqual(['#102 Refund for the RxJS course · closed']);
    expect(tab('Closed').getAttribute('aria-pressed')).toBe('true');
    expect(tab('All').getAttribute('aria-pressed')).toBe('false');
  });

  it('a filter set in the Store from elsewhere is shown by the page', () => {
    const { store, refresh, rows, tab } = render();
    store.dispatch(TicketsPageActions.filterChanged({ filter: 'open' }));
    refresh();
    expect(rows()).toEqual(['#101 Cannot open lesson 3 · open', '#103 Video does not load · open']);
    expect(tab('Open').getAttribute('aria-pressed')).toBe('true');
  });

  it('counts stay counts of all tickets while a filter is active', () => {
    const { store, refresh, tabs } = render();
    store.dispatch(TicketsPageActions.filterChanged({ filter: 'closed' }));
    refresh();
    expect(tabs().map((b) => b.textContent?.trim())).toEqual(['All (3)', 'Open (2)', 'Closed (1)']);
  });

  it('only open tickets have a Close button', () => {
    const { closeButtons } = render();
    expect(closeButtons().map((b) => b.textContent?.trim())).toEqual(['Close', 'Close']);
  });

  it('Close dispatches only Ticket Closed with the id, the page and the counts follow the Store', () => {
    const { dispatched, refresh, rows, tabs, closeButtons } = render();
    closeButtons()[1]?.click();
    refresh();
    expect(dispatched).toEqual([{ type: '[Tickets Page] Ticket Closed', ticketId: 103 }]);
    expect(rows()[2]).toBe('#103 Video does not load · closed');
    expect(tabs().map((b) => b.textContent?.trim())).toEqual(['All (3)', 'Open (1)', 'Closed (2)']);
  });

  it('an empty filter result shows No tickets', () => {
    const { store, refresh, el } = render();
    store.dispatch(TicketsApiActions.ticketsLoaded({ tickets: tickets.filter((t) => t.status === 'open') }));
    store.dispatch(TicketsPageActions.filterChanged({ filter: 'closed' }));
    refresh();
    expect(el.querySelector('[data-testid="empty"]')?.textContent?.trim()).toBe('No tickets');
  });

  it('no subscription to the Store state outlives the component', () => {
    const { fixture, observersBefore } = render();
    fixture.destroy();
    expect(TestBed.inject(State).observers.length).toBe(observersBefore);
  });
});
