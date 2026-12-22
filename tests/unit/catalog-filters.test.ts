import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { CatalogFilters } from '../../src/catalog-filters';
import { CatalogPageComponent } from '../../src/catalog-page.component';

async function open(url: string) {
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'catalog', component: CatalogPageComponent }])] });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url, CatalogPageComponent);
  const router = TestBed.inject(Router);
  const catalog = () => {
    const debug = harness.routeDebugElement;
    if (!debug) throw new Error('The catalog page is not on screen');
    return debug.injector.get(CatalogFilters);
  };
  const el = () => harness.routeNativeElement as HTMLElement;
  const titles = () => catalog().visibleCourses().map((course) => course.title);
  /** Waits for the navigation started by the page and renders the result. */
  const settle = async () => {
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  return { harness, router, catalog, el, titles, settle };
}

describe('CatalogFilters: reading the URL', () => {
  it('without query params the filters are empty and every course is visible', async () => {
    const { catalog, titles } = await open('/catalog');
    expect(catalog().filters()).toEqual({ q: '', level: 'all', free: false });
    expect(titles()).toHaveLength(5);
  });

  it('q, level and free come from the URL and filter the courses', async () => {
    const { catalog, titles } = await open('/catalog?q=%20Angular%20&level=beginner&free=true');
    expect(catalog().filters()).toEqual({ q: 'Angular', level: 'beginner', free: true });
    expect(titles()).toEqual(['Angular basics']);
  });

  it('an unknown level and a free value other than true fall back to the defaults', async () => {
    const { catalog, titles } = await open('/catalog?level=expert&free=yes');
    expect(catalog().filters()).toEqual({ q: '', level: 'all', free: false });
    expect(titles()).toHaveLength(5);
  });

  it('the URL is the source of truth: a navigation to other params replaces the filters', async () => {
    const { harness, catalog, titles } = await open('/catalog?q=angular');
    await catalog().setFree(true);
    await harness.navigateByUrl('/catalog?level=advanced');
    expect(catalog().filters()).toEqual({ q: '', level: 'advanced', free: false });
    expect(titles()).toEqual(['RxJS in practice', 'Signals in depth']);
  });
});

describe('CatalogFilters: writing the URL', () => {
  it('setLevel and setFree put the value into the URL and the filters follow', async () => {
    const { router, catalog, titles } = await open('/catalog');
    await catalog().setLevel('advanced');
    expect(router.url).toBe('/catalog?level=advanced');
    await catalog().setFree(true);
    expect(router.url).toBe('/catalog?level=advanced&free=true');
    expect(titles()).toEqual(['Signals in depth']);
  });

  it('setSearch writes the trimmed text; an empty text removes q', async () => {
    const { router, catalog } = await open('/catalog');
    await catalog().setSearch('  rxjs ');
    expect(router.url).toBe('/catalog?q=rxjs');
    await catalog().setSearch('   ');
    expect(router.url).toBe('/catalog');
  });

  it('default values are removed from the URL instead of being written', async () => {
    const { router, catalog } = await open('/catalog?level=beginner&free=true');
    await catalog().setLevel('all');
    await catalog().setFree(false);
    expect(router.url).toBe('/catalog');
  });

  it('other query params stay: changing a filter keeps ?ref=mail', async () => {
    const { router, catalog } = await open('/catalog?ref=mail');
    await catalog().setFree(true);
    expect(router.url).toBe('/catalog?ref=mail&free=true');
  });

  it('reset removes q, level and free and keeps other params', async () => {
    const { router, catalog } = await open('/catalog?ref=mail&q=angular&level=beginner&free=true');
    await catalog().reset();
    expect(router.url).toBe('/catalog?ref=mail');
  });
});

describe('CatalogPageComponent', () => {
  it('the controls show the filters from the URL; no match shows No courses match', async () => {
    const { el } = await open('/catalog?q=vue&level=advanced&free=true');
    const search = el().querySelector<HTMLInputElement>('input[aria-label="Search courses"]');
    const free = el().querySelector<HTMLInputElement>('input[aria-label="Free only"]');
    const level = el().querySelector<HTMLSelectElement>('select');
    expect(search?.value).toBe('vue');
    expect(free?.checked).toBe(true);
    expect(level?.value).toBe('advanced');
    expect(el().querySelector('[data-testid="count"]')?.textContent).toContain('0 courses');
    expect(el().querySelector('[data-testid="empty"]')?.textContent).toContain('No courses match');
  });

  it('choosing a level and clicking Reset change the URL and the list', async () => {
    const { router, el, settle } = await open('/catalog');
    const level = el().querySelector('select') as HTMLSelectElement;
    level.value = 'beginner';
    level.dispatchEvent(new Event('change'));
    await settle();
    expect(router.url).toBe('/catalog?level=beginner');
    expect([...el().querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([
      'Angular basics',
      'Angular forms',
      'TypeScript basics',
    ]);
    (el().querySelector('[data-testid="reset"]') as HTMLButtonElement).click();
    await settle();
    expect(router.url).toBe('/catalog');
    expect(el().querySelector('[data-testid="count"]')?.textContent).toContain('5 courses');
  });
});
