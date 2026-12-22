export type Category = 'audio' | 'laptops' | 'accessories';

/** Фильтр каталога: одна категория или все товары сразу. */
export type CategoryFilter = Category | 'all';

export interface Product {
  id: number;
  title: string;
  category: Category;
  price: number;
}

export type CatalogStatus = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Состояние фичи «каталог» в Store.
 *
 * Этот файл менять не нужно.
 */
export interface CatalogState {
  products: Product[];
  selectedCategory: CategoryFilter;
  status: CatalogStatus;
  error: string | null;
}

export const initialCatalogState: CatalogState = {
  products: [],
  selectedCategory: 'all',
  status: 'idle',
  error: null,
};
