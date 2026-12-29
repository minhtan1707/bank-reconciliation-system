import { CellValue, stream as ExcelStream } from 'exceljs';
import { Readable } from 'node:stream';
import { hasRequiredColumns, normalizeHeaderName } from './import-header.util';
import { RawImportRow } from './raw-import-row';

/**
 * Streams Excel rows without loading the whole workbook into memory.
 */
export class ExcelRowStreamer {
  /**
   * Yields data rows from the first worksheet. Throws when required columns are missing.
   */
  async *streamRows(stream: Readable): AsyncGenerator<RawImportRow> {
    const workbookReader = new ExcelStream.xlsx.WorkbookReader(stream, {
      entries: 'emit',
      sharedStrings: 'cache',
      worksheets: 'emit',
    });
    for await (const worksheet of workbookReader) {
      yield* this.streamWorksheet(worksheet);
      return;
    }
    throw new Error('Excel file is missing required columns');
  }

  private async *streamWorksheet(
    worksheet: AsyncIterable<{ number: number; values: CellValue[] | { [key: string]: CellValue } }>,
  ): AsyncGenerator<RawImportRow> {
    let headers: string[] = [];
    for await (const row of worksheet) {
      const values: string[] = this.toCellStrings(row.values);
      if (row.number === 1) {
        headers = values.map((value: string) => normalizeHeaderName(value));
        if (!hasRequiredColumns(headers)) {
          throw new Error('Excel file is missing required columns');
        }
        continue;
      }
      yield this.toRawRow(row.number, headers, values);
    }
    if (headers.length === 0) {
      throw new Error('Excel file is missing required columns');
    }
  }

  private toRawRow(
    sourceRowNumber: number,
    headers: readonly string[],
    values: readonly string[],
  ): RawImportRow {
    return {
      sourceRowNumber,
      date: this.readHeaderValue(headers, values, 'date'),
      content: this.readHeaderValue(headers, values, 'content'),
      amount: this.readHeaderValue(headers, values, 'amount'),
      type: this.readHeaderValue(headers, values, 'type'),
    };
  }

  private readHeaderValue(
    headers: readonly string[],
    values: readonly string[],
    columnName: string,
  ): string {
    const index: number = headers.indexOf(columnName);
    if (index < 0) {
      return '';
    }
    return values[index] ?? '';
  }

  private toCellStrings(
    values: CellValue[] | { [key: string]: CellValue },
  ): string[] {
    if (!Array.isArray(values)) {
      return [];
    }
    return values.slice(1).map((value: CellValue) => this.toCellString(value));
  }

  private toCellString(value: CellValue): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (value instanceof Date) {
      return this.formatDate(value);
    }
    if (typeof value === 'object' && 'text' in value) {
      return String(value.text ?? '').trim();
    }
    return String(value).trim();
  }

  private formatDate(value: Date): string {
    const day: string = String(value.getUTCDate()).padStart(2, '0');
    const month: string = String(value.getUTCMonth() + 1).padStart(2, '0');
    const year: string = String(value.getUTCFullYear());
    const hour: string = String(value.getUTCHours()).padStart(2, '0');
    const minute: string = String(value.getUTCMinutes()).padStart(2, '0');
    const second: string = String(value.getUTCSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
  }
}
