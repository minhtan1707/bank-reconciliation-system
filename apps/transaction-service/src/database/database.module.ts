import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateTransactionsTableMigration1735430400000 } from './migrations/create-transactions-table.migration';

/**
 * PostgreSQL connection for transaction persistence.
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
        migrations: [CreateTransactionsTableMigration1735430400000],
        migrationsRun: true,
        migrationsTableName: 'migrations_transaction_service',
      }),
    }),
  ],
})
export class DatabaseModule {}
