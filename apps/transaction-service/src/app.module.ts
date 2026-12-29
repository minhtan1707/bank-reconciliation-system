import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { TransactionModule } from './transaction/transaction.module';

/**
 * Root module for the transaction persistence API.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    DatabaseModule,
    HealthModule,
    TransactionModule,
  ],
})
export class AppModule {}
