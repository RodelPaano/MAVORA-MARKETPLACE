// core/utils/mapper_utils.ts

export function toStringValue(value: unknown, fallback = ""): string {
  return value == null ? fallback : String(value);
}

export function toOptionalString(value: unknown): string | undefined {
  return value == null ? undefined : String(value);
}

export function toBoolean(value: unknown, fallback = false): boolean {
  return value == null ? fallback : Boolean(value);
}

export function toDate(value: unknown): Date {
  return new Date(String(value));
}

export function toNumber(value: unknown, fallback = 0): number {
  return value == null ? fallback : Number(value);
}

export function toOptionalNumber(value: unknown): number | undefined {
  return value == null ? undefined : Number(value);
}

export function cleanObject<T extends object>(
  obj: Record<string, unknown>,
): Partial<T> {
  const newObj: Record<string, unknown> = {};
  for (const Key in obj) {
    if (obj[Key] !== null && obj[Key] !== undefined) {
      newObj[Key] = obj[Key];
    }
  }
  return newObj as Partial<T>;
}
