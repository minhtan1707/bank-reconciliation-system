import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Creates the empty users table used by back-office login.
 */
export class CreateUsersTableMigration1735430400001
  implements MigrationInterface
{
  name = 'CreateUsersTableMigration1735430400001';

  /**
   * Creates the users table when it is missing.
   */
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        username varchar(64) NOT NULL UNIQUE,
        password_hash text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  /**
   * Drops the users table.
   */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS users');
  }
}
