import { ProductsApi, type Product } from '../../src/products-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  query: string;
  signal: AbortSignal;
  resolve(products: Product[]): Promise<void>;
  reject(error: Error): Promise<void>;
}

/**
 * Fake ProductsApi: records every call and never answers on its own.
 * With ignoreAbort it behaves like a server that does not support cancellation:
 * an aborted request still answers later.
 */
export class FakeProductsApi implements Pick<ProductsApi, 'search'> {
  readonly calls: PendingCall[] = [];

  constructor(private readonly options: { ignoreAbort?: boolean } = {}) {}

  search(query: string, signal: AbortSignal): Promise<Product[]> {
    return new Promise<Product[]>((resolve, reject) => {
      this.calls.push({
        query,
        signal,
        // Settle the promise, then let the store's await continue before the test checks anything.
        resolve: async (products) => {
          resolve(products);
          await flush();
        },
        reject: async (error) => {
          reject(error);
          await flush();
        },
      });
      if (!this.options.ignoreAbort) {
        signal.addEventListener('abort', () => reject(new DOMException('Request aborted', 'AbortError')));
      }
    });
  }

  call(index: number): PendingCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

export const product = (id: number, title: string): Product => ({ id, title });
