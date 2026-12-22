import { Subject, type Observable } from 'rxjs';

import { ProductsApi, type Product } from '../../src/products-api';

/** Fake ProductsApi: every call returns its own Subject, the test decides when and how it ends. */
export class FakeProductsApi implements Pick<ProductsApi, 'getProducts' | 'addToCart'> {
  readonly loads: Subject<Product[]>[] = [];
  readonly adds: { productId: number; response: Subject<void> }[] = [];

  getProducts(): Observable<Product[]> {
    const response = new Subject<Product[]>();
    this.loads.push(response);
    return response;
  }

  addToCart(productId: number): Observable<void> {
    const response = new Subject<void>();
    this.adds.push({ productId, response });
    return response;
  }

  respond(index: number, products: Product[]): void {
    const load = this.load(index);
    load.next(products);
    load.complete();
  }

  failLoad(index: number, error: Error): void {
    this.load(index).error(error);
  }

  confirmAdd(index: number): void {
    const add = this.add(index);
    add.response.next();
    add.response.complete();
  }

  failAdd(index: number, error: Error): void {
    this.add(index).response.error(error);
  }

  private load(index: number): Subject<Product[]> {
    const load = this.loads[index];
    if (!load) throw new Error(`The state called getProducts() ${this.loads.length} time(s), the test expected call #${index + 1}`);
    return load;
  }

  private add(index: number) {
    const add = this.adds[index];
    if (!add) throw new Error(`The state called addToCart() ${this.adds.length} time(s), the test expected call #${index + 1}`);
    return add;
  }
}

export const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', price: 129 },
  { id: 2, title: 'Bluetooth speaker', price: 59 },
  { id: 3, title: 'Action camera', price: 249 },
];
