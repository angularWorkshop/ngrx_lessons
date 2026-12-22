/**
 * Правила повторов для загрузки дашборда.
 *
 * TODO: реши, сколько раз повторять, какие ошибки стоит повторять, а какие нет, и сколько ждать
 * перед каждым повтором. Числа и статусы — в задании.
 */
export const MAX_RETRIES = 5;

export function isRetryable(error: unknown): boolean {
  return error !== undefined;
}

export function retryDelay(retryNumber: number): number {
  return retryNumber * 0;
}
