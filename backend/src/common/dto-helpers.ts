import { BadRequestException } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { ValidateIf } from 'class-validator';

export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export const NormalizeEmail = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

export const ToStrictInt = () =>
  Transform(({ value }) =>
    typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value,
  );

export const IfDefined = () => ValidateIf((_o, v) => v !== undefined);

export function assertNotEmpty(dto: object): void {
  const provided = Object.values(dto).filter((v) => v !== undefined);
  if (provided.length === 0) {
    throw new BadRequestException('Update body must contain at least one field');
  }
}
