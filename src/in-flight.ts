export class InFlightRequests<K, V> {
  private readonly pending = new Map<K, Promise<V>>();

  run(key: K, start: () => Promise<V>): Promise<V> {
    const running = this.pending.get(key);
    if (running) return running;
    const request = start().finally(() => this.pending.delete(key));
    this.pending.set(key, request);
    return request;
  }

  get size(): number {
    return this.pending.size;
  }
}
