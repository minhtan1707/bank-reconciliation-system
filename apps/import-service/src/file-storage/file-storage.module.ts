import { Module } from '@nestjs/common';
import { FileStorage } from './file-storage';
import { FILE_STORAGE } from './file-storage.token';
import { LocalDiskFileStorage } from './local-disk-file-storage';

/**
 * File storage feature with a local disk adapter.
 */
@Module({
  providers: [
    LocalDiskFileStorage,
    {
      provide: FILE_STORAGE,
      useExisting: LocalDiskFileStorage,
    },
    {
      provide: FileStorage,
      useExisting: LocalDiskFileStorage,
    },
  ],
  exports: [FILE_STORAGE, LocalDiskFileStorage, FileStorage],
})
export class FileStorageModule {}
