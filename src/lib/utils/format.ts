import { format } from "date-fns"

/** Formats a date as e.g. "Jun 17, 2026". */
export function formatDate(date: Date | string): string {
  return format(new Date(date), "MMM d, yyyy")
}

/** Formats a date for an <input type="date"> value (yyyy-MM-dd). */
export function toDateInputValue(date: Date | string): string {
  return format(new Date(date), "yyyy-MM-dd")
}

/** Returns initials (max 2 chars) from a name, for avatars. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part.charAt(0).toUpperCase()).join("") || "?"
}
