import { Readable } from 'node:stream';
import { CsvRowStreamer } from './csv-row.streamer';
import { RawImportRow } from './raw-import-row';

describe('CsvRowStreamer', () => {
  it('streams sample CSV rows without loading a workbook model', async () => {
    const inputCsv = [
      'date,content,amount,type',
      '21/03/2020 10:20:11,Any text there,+100.000,Deposit',
      '20/03/2020 20:20:11,Any text there,-50.000,Withdraw',
    ].join('\n');
    const streamer: CsvRowStreamer = new CsvRowStreamer();
    const actualRows: RawImportRow[] = [];
    for await (const row of streamer.streamRows(Readable.from([inputCsv]))) {
      actualRows.push(row);
    }
    expect(actualRows).toEqual([
      {
        sourceRowNumber: 2,
        date: '21/03/2020 10:20:11',
        content: 'Any text there',
        amount: '+100.000',
        type: 'Deposit',
      },
      {
        sourceRowNumber: 3,
        date: '20/03/2020 20:20:11',
        content: 'Any text there',
        amount: '-50.000',
        type: 'Withdraw',
      },
    ]);
  });
});
