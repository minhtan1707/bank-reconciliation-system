import { TRANSACTION_TYPE } from '@app/shared';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

/**
 * One validated transaction in an internal batch request.
 */
export class TransactionItemDto {
  @IsISO8601()
  occurred_at: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsNotEmpty()
  amount: string;

  @IsIn([TRANSACTION_TYPE.DEPOSIT, TRANSACTION_TYPE.WITHDRAW])
  type: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  source_row_number: number;
}
