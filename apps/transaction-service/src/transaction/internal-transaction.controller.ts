import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CreateTransactionsBatchResponseDto } from '@app/shared';
import { CreateTransactionsBatchDto } from './dto/create-transactions-batch.dto';
import { InternalTokenGuard } from './internal-token.guard';
import { TransactionService } from './transaction.service';

/**
 * Internal persistence API used by import-service.
 */
@Controller('internal/transactions')
@UseGuards(InternalTokenGuard)
export class InternalTransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  /**
   * Persists one streamed import batch.
   */
  @Post('batch')
  async createBatch(
    @Body() body: CreateTransactionsBatchDto,
  ): Promise<CreateTransactionsBatchResponseDto> {
    return this.transactionService.createBatch(body);
  }
}
