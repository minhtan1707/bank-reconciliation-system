import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TRANSACTION_TYPE } from '@app/shared';
import { Repository } from 'typeorm';
import { CreateTransactionsBatchDto } from './dto/create-transactions-batch.dto';
import { TransactionEntity } from './transaction.entity';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  let transactionService: TransactionService;
  let execute: jest.Mock;
  let count: jest.Mock;

  beforeEach(async () => {
    execute = jest.fn().mockResolvedValue({ identifiers: [{ id: 'row-1' }] });
    count = jest.fn().mockResolvedValue(2);
    const queryBuilder = {
      insert: jest.fn().mockReturnThis(),
      into: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      orIgnore: jest.fn().mockReturnThis(),
      execute,
    };
    const repository: Partial<Repository<TransactionEntity>> = {
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      count,
    };
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionService,
        {
          provide: getRepositoryToken(TransactionEntity),
          useValue: repository,
        },
      ],
    }).compile();
    transactionService = moduleRef.get(TransactionService);
  });

  it('inserts a batch and returns the inserted count', async () => {
    const inputBatch: CreateTransactionsBatchDto = {
      import_id: '3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f',
      transactions: [
        {
          occurred_at: '2020-03-21T10:20:11.000Z',
          content: 'Any text there',
          amount: '100.000',
          type: TRANSACTION_TYPE.DEPOSIT,
          source_row_number: 2,
        },
      ],
    };
    const actualResult = await transactionService.createBatch(inputBatch);
    expect(actualResult).toEqual({
      import_id: inputBatch.import_id,
      inserted_count: 1,
    });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('counts persisted rows for an import session', async () => {
    const actualCount: number = await transactionService.countByImportId(
      '3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f',
    );
    expect(actualCount).toBe(2);
    expect(count).toHaveBeenCalledTimes(1);
  });
});
