import { IMPORT_BATCH_SIZE } from '@app/shared';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { TransactionItemDto } from './transaction-item.dto';

/**
 * Internal batch persistence request from import-service.
 */
export class CreateTransactionsBatchDto {
  @IsUUID()
  import_id: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(IMPORT_BATCH_SIZE)
  @ValidateNested({ each: true })
  @Type(() => TransactionItemDto)
  transactions: TransactionItemDto[];
}
