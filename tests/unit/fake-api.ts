import { ProductsApi, type Product } from '../../src/products-api';

/** Fake ProductsApi: counts calls and answers only when the test says so. */
export class FakeProductsApi implements Pick<ProductsApi, 'getProducts'> {
  private readonly pending: { resolve(products: Product[]): void; reject(error: Error): void }[] = [];

  get calls(): number {
    return this.pending.length;
  }

  getProducts(): Promise<Product[]> {
    return new Promise<Product[]>((resolve, reject) => this.pending.push({ resolve, reject }));
  }

  async resolve(products: Product[]): Promise<void> {
    this.last().resolve(products);
    await flush();
  }

  async reject(error: Error): Promise<void> {
    this.last().reject(error);
    await flush();
  }

  private last() {
    const call = this.pending.at(-1);
    if (!call) throw new Error('The component never called ProductsApi.getProducts()');
    return call;
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

export const PRODUCTS: Product[] = [
  { id: 1, title: 'Wireless headphones', category: 'audio', price: 129 },
  { id: 2, title: 'Bluetooth speaker', category: 'audio', price: 59 },
  { id: 3, title: 'Action camera', category: 'video', price: 249 },
  { id: 5, title: 'USB-C hub', category: 'accessories', price: 45 },
];
