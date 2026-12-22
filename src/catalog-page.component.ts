import { Component, OnInit, signal } from '@angular/core';

import type { CategoryFilter } from './catalog.actions';
import type { Product } from './products-api';

/**
 * Страница каталога. Шаблон готов.
 *
 * TODO: поля ниже — заглушки, страница ничего не знает о сторе. Читай данные из CatalogState,
 * при старте загрузи каталог через ProductsApi, клики по кнопкам превращай в действия.
 */
@Component({
  selector: 'app-catalog-page',
  template: `
    <nav>
      @for (option of categories; track option) {
        <button type="button" [attr.data-category]="option" [class.active]="category() === option" (click)="selectCategory(option)">
          {{ option }}
        </button>
      }
    </nav>
    @if (loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }
    <ul>
      @for (product of products(); track product.id) {
        <li>
          <button type="button" (click)="selectProduct(product.id)">{{ product.title }}</button>
        </li>
      }
    </ul>
    @if (selected(); as product) {
      <section data-testid="details">
        <h2>{{ product.title }}</h2>
        <p>{{ product.price }} USD</p>
      </section>
    }
  `,
})
export class CatalogPageComponent implements OnInit {
  protected readonly categories: CategoryFilter[] = ['all', 'audio', 'video', 'accessories'];
  protected readonly products = signal<Product[]>([]);
  protected readonly selected = signal<Product | null>(null);
  protected readonly category = signal<CategoryFilter>('all');
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {}

  protected selectCategory(_category: CategoryFilter): void {}

  protected selectProduct(_id: number): void {}
}
