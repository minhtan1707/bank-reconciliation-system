/**
 * One parsed spreadsheet row before validation.
 */
export interface RawImportRow {
  readonly sourceRowNumber: number;
  readonly date: string;
  readonly content: string;
  readonly amount: string;
  readonly type: string;
}
