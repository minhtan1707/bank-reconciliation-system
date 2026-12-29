import { BadRequestException, Injectable } from '@nestjs/common';
import {
  IMPORT_SESSION_STATUS,
  ImportAcceptedResponseDto,
  ImportSessionResponseDto,
} from '@app/shared';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { FileStorage } from '../file-storage/file-storage';
import { ImportSessionService } from '../import-session/import-session.service';
import { ImportFileParser } from './import-file.parser';
import { ImportWorkerService } from './import-worker.service';

/**
 * Accepts import uploads and exposes session status.
 */
@Injectable()
export class ImportService {
  private readonly parser: ImportFileParser = new ImportFileParser();

  constructor(
    private readonly importSessionService: ImportSessionService,
    private readonly importWorkerService: ImportWorkerService,
    private readonly fileStorage: FileStorage,
  ) {}

  /**
   * Saves the upload, creates a session, and returns import_id immediately.
   */
  async acceptUpload(
    file: Express.Multer.File | undefined,
  ): Promise<ImportAcceptedResponseDto> {
    const uploadedFile: Express.Multer.File = this.requireSupportedFile(file);
    const importId: string = randomUUID();
    const storageKey: string = await this.saveUploadedFile(
      importId,
      uploadedFile,
    );
    await this.importSessionService.createAccepted({
      importId,
      fileName: uploadedFile.originalname,
      storageKey,
    });
    this.importWorkerService.start(importId);
    return {
      import_id: importId,
      status: IMPORT_SESSION_STATUS.ACCEPTED,
      file_name: uploadedFile.originalname,
    };
  }

  /**
   * Returns the current session status for polling.
   */
  async getStatus(importId: string): Promise<ImportSessionResponseDto> {
    return this.importSessionService.getByImportId(importId);
  }

  private requireSupportedFile(
    file: Express.Multer.File | undefined,
  ): Express.Multer.File {
    if (!file) {
      throw new BadRequestException('Import file is required');
    }
    if (!this.parser.isSupportedFile(file.originalname)) {
      throw new BadRequestException('Only .csv and .xlsx files are supported');
    }
    return file;
  }

  private async saveUploadedFile(
    importId: string,
    file: Express.Multer.File,
  ): Promise<string> {
    const storageKey: string = await this.fileStorage.save({
      importId,
      fileName: file.originalname,
      stream: createReadStream(file.path),
    });
    await unlink(file.path);
    return storageKey;
  }
}
