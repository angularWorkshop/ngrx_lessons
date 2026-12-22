import type { Category, Product } from './products-api';

export type CategoryFilter = Category | 'all';

/**
 * Действия каталога. Первое уже готово.
 *
 * TODO: у остальных пустой type, а NGXS находит обработчик именно по нему.
 * Дай каждому действию своё имя в том же формате.
 */
export class LoadCatalog {
  static readonly type = '[Catalog] Load';
}

export class CatalogLoaded {
  static readonly type = '';
  constructor(readonly products: Product[]) {}
}

export class CatalogLoadFailed {
  static readonly type = '';
  constructor(readonly message: string) {}
}

export class SelectCategory {
  static readonly type = '';
  constructor(readonly category: CategoryFilter) {}
}

export class SelectProduct {
  static readonly type = '';
  constructor(readonly id: number | null) {}
}
