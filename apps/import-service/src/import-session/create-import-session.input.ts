/**
 * Input used when a new import session is accepted.
 */
export interface CreateImportSessionInput {
  readonly importId: string;
  readonly fileName: string;
  readonly storageKey: string;
}
