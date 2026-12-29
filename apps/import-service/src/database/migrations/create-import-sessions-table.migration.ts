import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Creates the empty import_sessions table used by import polling.
 */
export class CreateImportSessionsTableMigration1735430400002
  implements MigrationInterface
{
  name = 'CreateImportSessionsTableMigration1735430400002';

  /**
   * Creates the import_sessions table when it is missing.
   */
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS import_sessions (
        import_id uuid PRIMARY KEY,
        file_name varchar(255) NOT NULL,
        storage_key varchar(512) NOT NULL,
        status varchar(32) NOT NULL,
        processed_count integer NOT NULL DEFAULT 0,
        failed_count integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  /**
   * Drops the import_sessions table.
   */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS import_sessions');
  }
}
