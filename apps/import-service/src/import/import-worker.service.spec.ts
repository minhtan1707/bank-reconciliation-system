import { IMPORT_SESSION_STATUS } from '@app/shared';
import { FileStorage } from '../file-storage/file-storage';
import { ImportSessionService } from '../import-session/import-session.service';
import { ImportWorkerService } from './import-worker.service';
import { TransactionBatchClient } from './transaction-batch.client';
import { Readable } from 'node:stream';

describe('ImportWorkerService', () => {
  it('marks a session completed after streaming the saved CSV file', async () => {
    const importSessionService = {
      findRecoverable: jest.fn().mockResolvedValue([]),
      markProcessing: jest.fn(),
      getEntity: jest.fn().mockResolvedValue({
        importId: 'import-1',
        fileName: 'transactions.csv',
        storageKey: 'uploads/import-1/transactions.csv',
        processedCount: 0,
        failedCount: 0,
      }),
      updateCounts: jest.fn(),
      markFinished: jest.fn(),
    };
    const transactionBatchClient = {
      sendBatch: jest.fn().mockResolvedValue({
        import_id: 'import-1',
        inserted_count: 2,
      }),
    };
    const fileStorage = {
      open: jest.fn().mockResolvedValue(
        Readable.from([
          [
            'date,content,amount,type',
            '21/03/2020 10:20:11,Any text there,+100.000,Deposit',
            '20/03/2020 20:20:11,Any text there,-50.000,Withdraw',
          ].join('\n'),
        ]),
      ),
    };
    const worker: ImportWorkerService = new ImportWorkerService(
      importSessionService as unknown as ImportSessionService,
      transactionBatchClient as unknown as TransactionBatchClient,
      fileStorage as unknown as FileStorage,
    );
    await worker.process('import-1');
    expect(transactionBatchClient.sendBatch).toHaveBeenCalledTimes(1);
    expect(importSessionService.markFinished).toHaveBeenCalledWith({
      importId: 'import-1',
      status: IMPORT_SESSION_STATUS.COMPLETED,
      processedCount: 2,
      failedCount: 0,
    });
  });
});
