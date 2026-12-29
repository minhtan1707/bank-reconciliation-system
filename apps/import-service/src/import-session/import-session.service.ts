import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  IMPORT_SESSION_STATUS,
  ImportSessionResponseDto,
} from '@app/shared';
import { In, Repository } from 'typeorm';
import { CreateImportSessionInput } from './create-import-session.input';
import { ImportSessionEntity } from './import-session.entity';

/**
 * Persists and reads import session state.
 */
@Injectable()
export class ImportSessionService {
  constructor(
    @InjectRepository(ImportSessionEntity)
    private readonly sessionsRepository: Repository<ImportSessionEntity>,
  ) {}

  /**
   * Creates an accepted session for a saved upload.
   */
  async createAccepted(
    input: CreateImportSessionInput,
  ): Promise<ImportSessionEntity> {
    const session: ImportSessionEntity = this.sessionsRepository.create({
      importId: input.importId,
      fileName: input.fileName,
      storageKey: input.storageKey,
      status: IMPORT_SESSION_STATUS.ACCEPTED,
      processedCount: 0,
      failedCount: 0,
    });
    return this.sessionsRepository.save(session);
  }

  /**
   * Returns the public status payload for one import id.
   */
  async getByImportId(importId: string): Promise<ImportSessionResponseDto> {
    const session: ImportSessionEntity | null =
      await this.sessionsRepository.findOne({
        where: { importId },
      });
    if (!session) {
      throw new NotFoundException('Import session not found');
    }
    return this.toResponse(session);
  }

  /**
   * Loads a session entity for background processing.
   */
  async getEntity(importId: string): Promise<ImportSessionEntity> {
    const session: ImportSessionEntity | null =
      await this.sessionsRepository.findOne({
        where: { importId },
      });
    if (!session) {
      throw new NotFoundException('Import session not found');
    }
    return session;
  }

  /**
   * Lists sessions that still need background work after a restart.
   */
  async findRecoverable(): Promise<ImportSessionEntity[]> {
    return this.sessionsRepository.find({
      where: {
        status: In([
          IMPORT_SESSION_STATUS.ACCEPTED,
          IMPORT_SESSION_STATUS.PROCESSING,
        ]),
      },
    });
  }

  /**
   * Marks a session as processing.
   */
  async markProcessing(importId: string): Promise<void> {
    await this.sessionsRepository.update(
      { importId },
      { status: IMPORT_SESSION_STATUS.PROCESSING },
    );
  }

  /**
   * Stores the latest processed and failed counts.
   */
  async updateCounts(input: {
    readonly importId: string;
    readonly processedCount: number;
    readonly failedCount: number;
  }): Promise<void> {
    await this.sessionsRepository.update(
      { importId: input.importId },
      {
        processedCount: input.processedCount,
        failedCount: input.failedCount,
      },
    );
  }

  /**
   * Marks a session completed or failed with the final counts.
   */
  async markFinished(input: {
    readonly importId: string;
    readonly status: string;
    readonly processedCount: number;
    readonly failedCount: number;
  }): Promise<void> {
    await this.sessionsRepository.update(
      { importId: input.importId },
      {
        status: input.status,
        processedCount: input.processedCount,
        failedCount: input.failedCount,
      },
    );
  }

  private toResponse(session: ImportSessionEntity): ImportSessionResponseDto {
    return {
      import_id: session.importId,
      status: session.status,
      file_name: session.fileName,
      processed_count: session.processedCount,
      failed_count: session.failedCount,
    };
  }
}
