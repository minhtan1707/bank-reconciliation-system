/**
 * Public import session status values.
 */
export const IMPORT_SESSION_STATUS = {
  ACCEPTED: 'accepted',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export type ImportSessionStatus =
  (typeof IMPORT_SESSION_STATUS)[keyof typeof IMPORT_SESSION_STATUS];
