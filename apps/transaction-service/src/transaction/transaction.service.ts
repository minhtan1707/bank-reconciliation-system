import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTransactionsBatchResponseDto } from '@app/shared';
import { Repository } from 'typeorm';
import { CreateTransactionsBatchDto } from './dto/create-transactions-batch.dto';
import { TransactionItemDto } from './dto/transaction-item.dto';
import { TransactionEntity } from './transaction.entity';

/**
 * Persists imported transactions as one PostgreSQL row per item.
 */
@Injectable()
export class TransactionService {
  private readonly logger: Logger = new Logger(TransactionService.name);

  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactionsRepository: Repository<TransactionEntity>,
  ) {}

  /**
   * Inserts a batch and ignores rows already stored for the same import and source row.
   */
  async createBatch(
    input: CreateTransactionsBatchDto,
  ): Promise<CreateTransactionsBatchResponseDto> {
    this.logger.log(
      `Import ${input.import_id}: received batch of ${input.transactions.length} transactions`,
    );
    const rows: Array<Partial<TransactionEntity>> = input.transactions.map(
      (item: TransactionItemDto) => this.toEntity(input.import_id, item),
    );
    const insertResult = await this.transactionsRepository
      .createQueryBuilder()
      .insert()
      .into(TransactionEntity)
      .values(rows)
      .orIgnore()
      .execute();
    this.logger.log(
      `Import ${input.import_id}: wrote batch of ${rows.length} transactions to PostgreSQL`,
    );
    return {
      import_id: input.import_id,
      inserted_count: insertResult.identifiers.length,
    };
  }

  /**
   * Counts persisted rows for one import session.
   */
  async countByImportId(importId: string): Promise<number> {
    return this.transactionsRepository.count({
      where: { importId },
    });
  }

  private toEntity(
    importId: string,
    item: TransactionItemDto,
  ): Partial<TransactionEntity> {
    return {
      importId,
      sourceRowNumber: item.source_row_number,
      occurredAt: new Date(item.occurred_at),
      content: item.content,
      amount: item.amount,
      type: item.type,
    };
  }
}
