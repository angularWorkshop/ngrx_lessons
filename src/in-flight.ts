/**
 * Запросы «в полёте» по ключу.
 *
 * TODO: сейчас каждый вызов run запускает новый запрос. Пока запрос с этим ключом идёт,
 * все вызовы должны получать его промис, а после ответа или ошибки ключ освобождается.
 */
export class InFlightRequests<K, V> {
  run(key: K, start: () => Promise<V>): Promise<V> {
    return start();
  }

  get size(): number {
    return 0;
  }
}
