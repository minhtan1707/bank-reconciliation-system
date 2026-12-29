import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { FileStorageModule } from '../file-storage/file-storage.module';
import { ImportSessionModule } from '../import-session/import-session.module';
import { ImportController } from './import.controller';
import { ImportService } from './import.service';
import { ImportWorkerService } from './import-worker.service';
import { TransactionBatchClient } from './transaction-batch.client';

/**
 * Public import orchestration feature.
 */
@Module({
  imports: [HttpModule, FileStorageModule, ImportSessionModule],
  controllers: [ImportController],
  providers: [ImportService, ImportWorkerService, TransactionBatchClient],
})
export class ImportModule {}
