import { ValidatorFn } from '@angular/forms';

/** Fails with `{ past: true }` when the date (YYYY-MM-DD) is before today. */
export function notInPast(today: () => string): ValidatorFn {
  // Both are YYYY-MM-DD, so string order is date order.
  return (control) => (control.value && control.value < today() ? { past: true } : null);
}
