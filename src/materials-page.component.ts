import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { MaterialsPageActions } from './materials.actions';
import { materialsFeature } from './materials.feature';
import type { Material } from './materials.models';

/**
 * Страница материалов урока: список и кнопка Delete у каждого материала.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-materials-page',
  template: `
    @if (loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    <ul>
      @for (material of materials(); track material.id) {
        <li data-testid="material">
          {{ material.title }}
          <button type="button" (click)="remove(material)">Delete</button>
        </li>
      }
    </ul>
  `,
})
export class MaterialsPageComponent {
  private readonly store = inject(Store);

  protected readonly materials = this.store.selectSignal(materialsFeature.selectAllMaterials);
  protected readonly loading = this.store.selectSignal(materialsFeature.selectLoading);
  protected readonly error = this.store.selectSignal(materialsFeature.selectError);

  constructor() {
    this.store.dispatch(MaterialsPageActions.opened());
  }

  remove(material: Material): void {
    this.store.dispatch(MaterialsPageActions.deleteClicked({ material }));
  }
}
