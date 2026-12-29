import { parse } from 'csv-parse';
import { Readable } from 'node:stream';
import { hasRequiredColumns, readColumn } from './import-header.util';
import { RawImportRow } from './raw-import-row';

/**
 * Streams CSV rows without loading the whole file into memory.
 */
export class CsvRowStreamer {
  /**
   * Yields data rows from a CSV stream. Throws when required columns are missing.
   */
  async *streamRows(stream: Readable): AsyncGenerator<RawImportRow> {
    const parser = stream.pipe(
      parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true,
      }),
    );
    let sourceRowNumber = 1;
    let hasCheckedHeader = false;
    for await (const record of parser as AsyncIterable<Record<string, string>>) {
      sourceRowNumber += 1;
      if (!hasCheckedHeader) {
        this.assertRequiredColumns(Object.keys(record));
        hasCheckedHeader = true;
      }
      yield this.toRawRow(sourceRowNumber, record);
    }
    if (!hasCheckedHeader) {
      throw new Error('CSV file is missing required columns');
    }
  }

  private assertRequiredColumns(headers: readonly string[]): void {
    if (!hasRequiredColumns(headers)) {
      throw new Error('CSV file is missing required columns');
    }
  }

  private toRawRow(
    sourceRowNumber: number,
    record: Record<string, string>,
  ): RawImportRow {
    return {
      sourceRowNumber,
      date: readColumn(record, 'date'),
      content: readColumn(record, 'content'),
      amount: readColumn(record, 'amount'),
      type: readColumn(record, 'type'),
    };
  }
}
