import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { IMPORT_SESSION_STATUS } from '@app/shared';
import { ImportSessionEntity } from './import-session.entity';
import { ImportSessionService } from './import-session.service';

describe('ImportSessionService', () => {
  let importSessionService: ImportSessionService;
  let sessionsRepository: {
    create: jest.Mock;
    save: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    find: jest.Mock;
  };

  beforeEach(async () => {
    sessionsRepository = {
      create: jest.fn((value: Partial<ImportSessionEntity>) => value),
      save: jest.fn(async (value: Partial<ImportSessionEntity>) => value),
      findOne: jest.fn(),
      update: jest.fn(),
      find: jest.fn(),
    };
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        ImportSessionService,
        {
          provide: getRepositoryToken(ImportSessionEntity),
          useValue: sessionsRepository,
        },
      ],
    }).compile();
    importSessionService = moduleRef.get(ImportSessionService);
  });

  it('creates an accepted session', async () => {
    const actualSession = await importSessionService.createAccepted({
      importId: 'import-1',
      fileName: 'transactions.csv',
      storageKey: 'uploads/import-1/transactions.csv',
    });
    expect(actualSession.status).toBe(IMPORT_SESSION_STATUS.ACCEPTED);
  });

  it('returns session status for polling', async () => {
    sessionsRepository.findOne.mockResolvedValue({
      importId: 'import-1',
      fileName: 'transactions.csv',
      status: IMPORT_SESSION_STATUS.COMPLETED,
      processedCount: 2,
      failedCount: 0,
    });
    const actualStatus = await importSessionService.getByImportId('import-1');
    expect(actualStatus).toEqual({
      import_id: 'import-1',
      status: IMPORT_SESSION_STATUS.COMPLETED,
      file_name: 'transactions.csv',
      processed_count: 2,
      failed_count: 0,
    });
  });

  it('returns 404 when the session is missing', async () => {
    sessionsRepository.findOne.mockResolvedValue(null);
    await expect(
      importSessionService.getByImportId('missing'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
