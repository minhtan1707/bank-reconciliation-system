import { HttpService } from '@nestjs/axios';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthResponseDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

/**
 * Calls transaction-service over HTTP to prove inter-service communication.
 */
@Injectable()
export class DownstreamHealthService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Fetches transaction-service health through the internal HTTP API.
   */
  async getTransactionServiceHealth(): Promise<HealthResponseDto> {
    const baseUrl: string = this.configService.getOrThrow<string>(
      'TRANSACTION_SERVICE_BASE_URL',
    );
    try {
      const response = await firstValueFrom(
        this.httpService.get<HealthResponseDto>(`${baseUrl}/api/v1/health`),
      );
      return response.data;
    } catch {
      throw new ServiceUnavailableException(
        'transaction-service is unavailable',
      );
    }
  }
}
