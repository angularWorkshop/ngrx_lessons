import type { Category, Product } from './products-api';

export type CategoryFilter = Category | 'all';

export class LoadCatalog {
  static readonly type = '[Catalog] Load';
}

export class CatalogLoaded {
  static readonly type = '[Catalog] Loaded';
  constructor(readonly products: Product[]) {}
}

export class CatalogLoadFailed {
  static readonly type = '[Catalog] Load Failed';
  constructor(readonly message: string) {}
}

export class SelectCategory {
  static readonly type = '[Catalog] Select Category';
  constructor(readonly category: CategoryFilter) {}
}

export class SelectProduct {
  static readonly type = '[Catalog] Select Product';
  constructor(readonly id: number | null) {}
}
