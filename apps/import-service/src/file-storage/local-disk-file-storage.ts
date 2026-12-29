import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, isAbsolute, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { FileStorage } from './file-storage';
import { SaveFileInput } from './save-file.input';

const DEFAULT_STORAGE_ROOT = 'uploads';

/**
 * Local disk adapter that stores import files under uploads/.
 */
@Injectable()
export class LocalDiskFileStorage extends FileStorage implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  /**
   * Creates the local storage directory without writing sample files.
   */
  async onModuleInit(): Promise<void> {
    await mkdir(this.resolveStorageRoot(), { recursive: true });
  }

  /**
   * Saves a stream and returns the storage key.
   */
  async save(input: SaveFileInput): Promise<string> {
    const storageKey: string = this.buildStorageKey(input.importId, input.fileName);
    const absolutePath: string = this.toAbsolutePath(storageKey);
    await mkdir(dirname(absolutePath), { recursive: true });
    await pipeline(input.stream, createWriteStream(absolutePath));
    return storageKey;
  }

  /**
   * Opens a previously saved file as a readable stream.
   */
  async open(storageKey: string): Promise<Readable> {
    return createReadStream(this.toAbsolutePath(storageKey));
  }

  /**
   * Removes a stored file when cleanup is requested.
   */
  async delete(storageKey: string): Promise<void> {
    await rm(this.toAbsolutePath(storageKey), { force: true });
  }

  private getStorageRoot(): string {
    return this.configService.get<string>(
      'IMPORT_STORAGE_DIR',
      DEFAULT_STORAGE_ROOT,
    );
  }

  private resolveStorageRoot(): string {
    return this.toAbsolutePath(this.getStorageRoot());
  }

  private buildStorageKey(importId: string, fileName: string): string {
    return join(this.getStorageRoot(), importId, fileName).replaceAll('\\', '/');
  }

  private toAbsolutePath(storageKey: string): string {
    if (isAbsolute(storageKey)) {
      return storageKey;
    }
    return join(process.cwd(), storageKey);
  }
}
