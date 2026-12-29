import { TRANSACTION_TYPE } from '@app/shared';
import { ImportRowValidator } from './import-row.validator';
import { RawImportRow } from './raw-import-row';
import { ValidatedImportRow } from './validated-import-row';

describe('ImportRowValidator', () => {
  const validator: ImportRowValidator = new ImportRowValidator();

  it('accepts the assignment sample deposit row', () => {
    const inputRow: RawImportRow = {
      sourceRowNumber: 2,
      date: '21/03/2020 10:20:11',
      content: 'Any text there',
      amount: '+100.000',
      type: TRANSACTION_TYPE.DEPOSIT,
    };
    const actualRow: ValidatedImportRow | null = validator.validate(inputRow);
    expect(actualRow).toEqual({
      sourceRowNumber: 2,
      occurredAt: '2020-03-21T10:20:11.000Z',
      content: 'Any text there',
      amount: '100.000',
      type: TRANSACTION_TYPE.DEPOSIT,
    });
  });

  it('keeps the withdraw sign and scale', () => {
    const inputRow: RawImportRow = {
      sourceRowNumber: 3,
      date: '20/03/2020 20:20:11',
      content: 'Any text there',
      amount: '-50.000',
      type: TRANSACTION_TYPE.WITHDRAW,
    };
    const actualRow: ValidatedImportRow | null = validator.validate(inputRow);
    expect(actualRow?.amount).toBe('-50.000');
  });

  it('rejects an invalid date', () => {
    const inputRow: RawImportRow = {
      sourceRowNumber: 2,
      date: '2020-03-21',
      content: 'Any text there',
      amount: '+100.000',
      type: TRANSACTION_TYPE.DEPOSIT,
    };
    expect(validator.validate(inputRow)).toBeNull();
  });
});
