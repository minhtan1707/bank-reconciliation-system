const REQUIRED_COLUMNS = ['date', 'content', 'amount', 'type'] as const;

/**
 * Normalizes a header cell to the assignment column name.
 */
export function normalizeHeaderName(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Returns true when the header row contains every required column.
 */
export function hasRequiredColumns(headers: readonly string[]): boolean {
  const normalized: string[] = headers.map((header: string) =>
    normalizeHeaderName(header),
  );
  return REQUIRED_COLUMNS.every((column: string) => normalized.includes(column));
}

/**
 * Reads a named column from a header-mapped record.
 */
export function readColumn(
  record: Record<string, string>,
  columnName: string,
): string {
  const matchedKey: string | undefined = Object.keys(record).find(
    (key: string) => normalizeHeaderName(key) === columnName,
  );
  if (!matchedKey) {
    return '';
  }
  return String(record[matchedKey] ?? '').trim();
}
