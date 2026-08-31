/**
 * Copies only the DEFINED keys of `patch` onto `target` — unlike
 * `Object.assign`, a key present on `patch` with value `undefined` is
 * skipped instead of overwriting the existing value.
 *
 * Why this matters: this project targets ES2023, which compiles
 * TypeScript class fields with native define semantics — a hand-written
 * DTO like `class UpdateProfileDto { name?: string; phone?: string; }`
 * gets EVERY declared field initialized to an explicit `undefined` own
 * property on construction, not just the ones actually assigned. Since
 * Nest's ValidationPipe (with `transform: true`) builds these DTOs via
 * class-transformer's `plainToInstance` — which constructs a real
 * instance and copies the request body onto it, rather than using the
 * plain body object directly — a request containing only `{ phone: "…" }`
 * still produces a DTO instance with an own `name: undefined` property.
 * A plain `Object.assign(entity, dto)` then silently wipes `entity.name`.
 * (`PartialType`-generated update DTOs happen not to trigger this, since
 * they don't re-declare fields as literal class members — but relying on
 * that is fragile, so every partial-update call site uses this instead.)
 */
export function applyDefined<T extends object>(
  target: T,
  patch: Partial<T>,
): T {
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const value = patch[key];
    if (value !== undefined) {
      target[key] = value;
    }
  }
  return target;
}
