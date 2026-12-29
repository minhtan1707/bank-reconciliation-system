/**
 * Allowed transaction types from the assignment sample file.
 */
export const TRANSACTION_TYPE = {
  DEPOSIT: 'Deposit',
  WITHDRAW: 'Withdraw',
} as const;

export type TransactionType =
  (typeof TRANSACTION_TYPE)[keyof typeof TRANSACTION_TYPE];
