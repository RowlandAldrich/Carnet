/**
 * Normalizes a license plate for consistent storage and deduplication:
 * trims, uppercases, and collapses internal whitespace.
 */
export function normalizeLicensePlate(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, " ")
}
