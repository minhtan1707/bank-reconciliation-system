import {
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ImportAcceptedResponseDto,
  ImportSessionResponseDto,
} from '@app/shared';
import { diskStorage } from 'multer';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ImportService } from './import.service';

const TEMP_UPLOAD_DIR = join(process.cwd(), 'uploads', 'tmp');

/**
 * Public import and session status API.
 */
@Controller('imports')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  /**
   * Accepts an Excel or CSV file and returns import_id immediately.
   */
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (
          _request: unknown,
          _file: unknown,
          callback: (error: Error | null, destination: string) => void,
        ): void => {
          mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });
          callback(null, TEMP_UPLOAD_DIR);
        },
        filename: (
          _request: unknown,
          file: Express.Multer.File,
          callback: (error: Error | null, filename: string) => void,
        ): void => {
          callback(null, `${randomUUID()}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async createImport(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ImportAcceptedResponseDto> {
    return this.importService.acceptUpload(file);
  }

  /**
   * Returns the current status of one import session.
   */
  @Get(':importId')
  async getImportStatus(
    @Param('importId') importId: string,
  ): Promise<ImportSessionResponseDto> {
    return this.importService.getStatus(importId);
  }
}
