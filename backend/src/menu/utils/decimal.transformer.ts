import { ValueTransformer } from 'typeorm';

/**
 * MySQL's DECIMAL columns come back from the driver as strings (to avoid
 * silent floating-point precision loss). That's correct for storage but
 * awkward for API consumers, who expect `price` to be a JSON number.
 * This transformer converts number -> DB on write, and string -> number
 * on read, so `MenuItem.price` is always a `number` in application code.
 */
export class DecimalColumnTransformer implements ValueTransformer {
  to(data: number | undefined): number | undefined {
    return data;
  }

  from(data: string | null): number | null {
    return data === null ? null : parseFloat(data);
  }
}
