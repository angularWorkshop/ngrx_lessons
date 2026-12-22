import { ApiError } from './dashboard-api';

export const MAX_RETRIES = 2;

const RETRYABLE_STATUSES = [0, 500, 502, 503, 504];

export function isRetryable(error: unknown): boolean {
  return error instanceof ApiError && RETRYABLE_STATUSES.includes(error.status);
}

export function retryDelay(retryNumber: number): number {
  return 1000 * 2 ** (retryNumber - 1);
}
