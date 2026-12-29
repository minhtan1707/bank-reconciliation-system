import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Creates the empty transactions table used by import persistence.
 */
export class CreateTransactionsTableMigration1735430400000
  implements MigrationInterface
{
  name = 'CreateTransactionsTableMigration1735430400000';

  /**
   * Creates the transactions table and lookup index when they are missing.
   */
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        import_id uuid NOT NULL,
        source_row_number integer NOT NULL,
        occurred_at timestamptz NOT NULL,
        content text NOT NULL,
        amount numeric(18, 3) NOT NULL,
        type varchar(32) NOT NULL,
        CONSTRAINT transactions_import_row_unique UNIQUE (import_id, source_row_number)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS transactions_import_id_idx ON transactions (import_id)
    `);
  }

  /**
   * Drops the transactions table.
   */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS transactions');
  }
}
