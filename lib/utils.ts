/** Minimal class-name joiner (avoids an extra dependency). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Two-digit position in a sequence: 1 → "01". */
export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}
