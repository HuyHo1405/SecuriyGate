/**
 * Joins truthy class names into a single space-delimited string.
 */
export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
