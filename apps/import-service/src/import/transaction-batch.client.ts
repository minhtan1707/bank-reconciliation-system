import { HttpService } from '@nestjs/axios';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CreateTransactionsBatchResponseDto,
  INTERNAL_TOKEN_HEADER,
} from '@app/shared';
import { firstValueFrom } from 'rxjs';
import { ValidatedImportRow } from './validated-import-row';

const INTERNAL_HTTP_TIMEOUT_MS = 10000;
const INTERNAL_HTTP_RETRY_COUNT = 3;
const INTERNAL_HTTP_RETRY_DELAY_MS = 500;

/**
 * Sends validated import batches to transaction-service over HTTP.
 */
@Injectable()
export class TransactionBatchClient {
  private readonly logger: Logger = new Logger(TransactionBatchClient.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Posts one batch and retries transient failures.
   */
  async sendBatch(input: {
    readonly importId: string;
    readonly rows: readonly ValidatedImportRow[];
  }): Promise<CreateTransactionsBatchResponseDto> {
    let lastError: unknown;
    this.logger.log(
      `Import ${input.importId}: sending ${input.rows.length} transactions to transaction-service`,
    );
    for (let attempt = 1; attempt <= INTERNAL_HTTP_RETRY_COUNT; attempt += 1) {
      try {
        const result: CreateTransactionsBatchResponseDto =
          await this.postBatch(input);
        this.logger.log(
          `Import ${input.importId}: transaction-service accepted ${result.inserted_count} transactions`,
        );
        return result;
      } catch (err) {
        lastError = err;
        this.logger.warn(
          `Import ${input.importId}: batch attempt ${attempt}/${INTERNAL_HTTP_RETRY_COUNT} failed: ${err instanceof Error ? err.message : 'unknown error'}`,
        );
        await this.waitBeforeRetry(attempt);
      }
    }
    throw new ServiceUnavailableException(
      `transaction-service batch write failed: ${String(lastError)}`,
    );
  }

  private async postBatch(input: {
    readonly importId: string;
    readonly rows: readonly ValidatedImportRow[];
  }): Promise<CreateTransactionsBatchResponseDto> {
    const baseUrl: string = this.configService.getOrThrow<string>(
      'TRANSACTION_SERVICE_BASE_URL',
    );
    const internalToken: string = this.configService.getOrThrow<string>(
      'INTERNAL_SERVICE_TOKEN',
    );
    const response = await firstValueFrom(
      this.httpService.post<CreateTransactionsBatchResponseDto>(
        `${baseUrl}/api/v1/internal/transactions/batch`,
        {
          import_id: input.importId,
          transactions: input.rows.map((row: ValidatedImportRow) => ({
            occurred_at: row.occurredAt,
            content: row.content,
            amount: row.amount,
            type: row.type,
            source_row_number: row.sourceRowNumber,
          })),
        },
        {
          timeout: INTERNAL_HTTP_TIMEOUT_MS,
          headers: {
            [INTERNAL_TOKEN_HEADER]: internalToken,
          },
        },
      ),
    );
    return response.data;
  }

  private async waitBeforeRetry(attempt: number): Promise<void> {
    if (attempt >= INTERNAL_HTTP_RETRY_COUNT) {
      return;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, INTERNAL_HTTP_RETRY_DELAY_MS);
    });
  }
}
