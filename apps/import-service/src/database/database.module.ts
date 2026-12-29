import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateImportSessionsTableMigration1735430400002 } from './migrations/create-import-sessions-table.migration';
import { CreateUsersTableMigration1735430400001 } from './migrations/create-users-table.migration';

/**
 * PostgreSQL connection for import sessions and back-office users.
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres' as const,
        host: configService.get<string>('POSTGRES_HOST', 'localhost'),
        port: Number(configService.get<string>('POSTGRES_PORT', '5432')),
        username: configService.get<string>('POSTGRES_USER', 'reconciliation'),
        password: configService.get<string>(
          'POSTGRES_PASSWORD',
          'reconciliation',
        ),
        database: configService.get<string>(
          'POSTGRES_DB',
          'bank_reconciliation',
        ),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [
          CreateUsersTableMigration1735430400001,
          CreateImportSessionsTableMigration1735430400002,
        ],
        migrationsRun: true,
        migrationsTableName: 'migrations_import_service',
      }),
    }),
  ],
})
export class DatabaseModule {}
