import { Column, Entity, Index, PrimaryGeneratedColumn, Unique } from 'typeorm';

/**
 * One imported bank transaction persisted by transaction-service.
 */
@Entity({ name: 'transactions' })
@Index('transactions_import_id_idx', ['importId'])
@Unique('transactions_import_row_unique', ['importId', 'sourceRowNumber'])
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'import_id', type: 'uuid' })
  importId: string;

  @Column({ name: 'source_row_number', type: 'integer' })
  sourceRowNumber: number;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'numeric', precision: 18, scale: 3 })
  amount: string;

  @Column({ type: 'varchar', length: 32 })
  type: string;
}
