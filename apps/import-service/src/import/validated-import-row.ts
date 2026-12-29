/**
 * One validated transaction ready for persistence.
 */
export interface ValidatedImportRow {
  readonly sourceRowNumber: number;
  readonly occurredAt: string;
  readonly content: string;
  readonly amount: string;
  readonly type: string;
}
