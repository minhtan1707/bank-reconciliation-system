import { TRANSACTION_TYPE } from '@app/shared';
import { RawImportRow } from './raw-import-row';
import { ValidatedImportRow } from './validated-import-row';

const DATE_PATTERN =
  /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/;
const AMOUNT_PATTERN = /^[+-]?\d+(\.\d+)?$/;

/**
 * Validates assignment columns and converts them into persistence values.
 */
export class ImportRowValidator {
  /**
   * Returns a validated row, or null when the source row is invalid.
   */
  validate(row: RawImportRow): ValidatedImportRow | null {
    const occurredAt: string | null = this.parseOccurredAt(row.date);
    const amount: string | null = this.parseAmount(row.amount);
    if (!occurredAt || !amount || !row.content || !this.isAllowedType(row.type)) {
      return null;
    }
    return {
      sourceRowNumber: row.sourceRowNumber,
      occurredAt,
      content: row.content,
      amount,
      type: row.type,
    };
  }

  private parseOccurredAt(value: string): string | null {
    const match: RegExpExecArray | null = DATE_PATTERN.exec(value);
    if (!match) {
      return null;
    }
    const day: number = Number(match[1]);
    const month: number = Number(match[2]);
    const year: number = Number(match[3]);
    const hour: number = Number(match[4]);
    const minute: number = Number(match[5]);
    const second: number = Number(match[6]);
    const occurredAt: Date = new Date(
      Date.UTC(year, month - 1, day, hour, minute, second),
    );
    if (
      occurredAt.getUTCFullYear() !== year ||
      occurredAt.getUTCMonth() !== month - 1 ||
      occurredAt.getUTCDate() !== day
    ) {
      return null;
    }
    return occurredAt.toISOString();
  }

  private parseAmount(value: string): string | null {
    if (!AMOUNT_PATTERN.test(value)) {
      return null;
    }
    if (value.startsWith('+')) {
      return value.slice(1);
    }
    return value;
  }

  private isAllowedType(value: string): boolean {
    return (
      value === TRANSACTION_TYPE.DEPOSIT || value === TRANSACTION_TYPE.WITHDRAW
    );
  }
}
