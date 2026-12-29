/**
 * Internal batch persistence result. JSON keys stay snake_case.
 */
export class CreateTransactionsBatchResponseDto {
  import_id: string;
  inserted_count: number;
}
