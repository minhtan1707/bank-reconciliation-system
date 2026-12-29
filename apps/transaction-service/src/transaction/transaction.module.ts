import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InternalTokenGuard } from './internal-token.guard';
import { InternalTransactionController } from './internal-transaction.controller';
import { TransactionEntity } from './transaction.entity';
import { TransactionService } from './transaction.service';

/**
 * Transaction persistence feature for internal batch writes.
 */
@Module({
  imports: [TypeOrmModule.forFeature([TransactionEntity])],
  controllers: [InternalTransactionController],
  providers: [TransactionService, InternalTokenGuard],
})
export class TransactionModule {}
