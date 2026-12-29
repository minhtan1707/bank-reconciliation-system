import { extname } from 'node:path';
import { Readable } from 'node:stream';
import { CsvRowStreamer } from './csv-row.streamer';
import { ExcelRowStreamer } from './excel-row.streamer';
import { RawImportRow } from './raw-import-row';

const CSV_EXTENSION = '.csv';
const EXCEL_EXTENSION = '.xlsx';

/**
 * Selects the CSV or Excel streamer from the uploaded file name.
 */
export class ImportFileParser {
  private readonly csvRowStreamer: CsvRowStreamer = new CsvRowStreamer();
  private readonly excelRowStreamer: ExcelRowStreamer = new ExcelRowStreamer();

  /**
   * Returns true when the file name is a supported import type.
   */
  isSupportedFile(fileName: string): boolean {
    const extension: string = extname(fileName).toLowerCase();
    return extension === CSV_EXTENSION || extension === EXCEL_EXTENSION;
  }

  /**
   * Streams rows from a saved CSV or Excel file.
   */
  streamRows(fileName: string, stream: Readable): AsyncGenerator<RawImportRow> {
    const extension: string = extname(fileName).toLowerCase();
    if (extension === CSV_EXTENSION) {
      return this.csvRowStreamer.streamRows(stream);
    }
    if (extension === EXCEL_EXTENSION) {
      return this.excelRowStreamer.streamRows(stream);
    }
    throw new Error('Unsupported import file type');
  }
}
