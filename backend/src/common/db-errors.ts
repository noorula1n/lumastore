import { QueryFailedError } from 'typeorm';

export const isUniqueViolation = (err: unknown): boolean =>
  err instanceof QueryFailedError && (err as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === '23505';

export const escapeLike = (value: string): string => value.replace(/[\\%_]/g, (c) => `\\${c}`);
