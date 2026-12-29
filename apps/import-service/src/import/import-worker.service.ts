import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { IMPORT_BATCH_SIZE, IMPORT_SESSION_STATUS } from '@app/shared';
import { FileStorage } from '../file-storage/file-storage';
import { ImportSessionEntity } from '../import-session/import-session.entity';
import { ImportSessionService } from '../import-session/import-session.service';
import { ImportFileParser } from './import-file.parser';
import { ImportRowValidator } from './import-row.validator';
import { TransactionBatchClient } from './transaction-batch.client';
import { ValidatedImportRow } from './validated-import-row';
import { Readable } from 'node:stream';

/**
 * Streams a saved import file and persists validated rows in the background.
 */
@Injectable()
export class ImportWorkerService implements OnModuleInit {
  private readonly logger: Logger = new Logger(ImportWorkerService.name);
  private readonly parser: ImportFileParser = new ImportFileParser();
  private readonly validator: ImportRowValidator = new ImportRowValidator();

  constructor(
    private readonly importSessionService: ImportSessionService,
    private readonly transactionBatchClient: TransactionBatchClient,
    private readonly fileStorage: FileStorage,
  ) {}

  /**
   * Recovers unfinished sessions after a process restart.
   */
  async onModuleInit(): Promise<void> {
    const sessions: ImportSessionEntity[] =
      await this.importSessionService.findRecoverable();
    sessions.forEach((session: ImportSessionEntity) => {
      this.start(session.importId);
    });
  }

  /**
   * Starts background processing without blocking the HTTP response.
   */
  start(importId: string): void {
    setImmediate(() => {
      void this.process(importId);
    });
  }

  /**
   * Streams, validates, and persists one import session.
   */
  async process(importId: string): Promise<void> {
    try {
      await this.importSessionService.markProcessing(importId);
      await this.processSavedFile(importId);
    } catch (err) {
      this.logger.error(
        `Import ${importId} failed`,
        err instanceof Error ? err.stack : undefined,
      );
      const session: ImportSessionEntity =
        await this.importSessionService.getEntity(importId);
      await this.importSessionService.markFinished({
        importId,
        status: IMPORT_SESSION_STATUS.FAILED,
        processedCount: session.processedCount,
        failedCount: session.failedCount,
      });
    }
  }

  private async processSavedFile(importId: string): Promise<void> {
    const session: ImportSessionEntity =
      await this.importSessionService.getEntity(importId);
    const stream: Readable = await this.fileStorage.open(session.storageKey);
    let processedCount = 0;
    let failedCount = 0;
    let batch: ValidatedImportRow[] = [];
    for await (const row of this.parser.streamRows(session.fileName, stream)) {
      const validated: ValidatedImportRow | null = this.validator.validate(row);
      if (!validated) {
        failedCount += 1;
        continue;
      }
      batch.push(validated);
      if (batch.length >= IMPORT_BATCH_SIZE) {
        processedCount += await this.flushBatch(importId, batch);
        batch = [];
        await this.importSessionService.updateCounts({
          importId,
          processedCount,
          failedCount,
        });
      }
    }
    if (batch.length > 0) {
      processedCount += await this.flushBatch(importId, batch);
    }
    await this.importSessionService.markFinished({
      importId,
      status: IMPORT_SESSION_STATUS.COMPLETED,
      processedCount,
      failedCount,
    });
  }

  private async flushBatch(
    importId: string,
    batch: readonly ValidatedImportRow[],
  ): Promise<number> {
    await this.transactionBatchClient.sendBatch({
      importId,
      rows: batch,
    });
    return batch.length;
  }
}
