/**
 * Кэш «ключ → значение» со временем жизни: запись старше ttlMs считается устаревшей.
 *
 * TODO: сейчас кэш ничего не хранит. Храни значения вместе с моментом записи и отдавай
 * только свежие. Где проходит граница «свежее / устаревшее» — в задании.
 */
export class TtlCache<K, V> {
  constructor(private readonly ttlMs: number) {}

  get(key: K): V | undefined {
    return undefined;
  }

  set(key: K, value: V): void {}

  invalidate(key: K): void {}

  clear(): void {}
}
