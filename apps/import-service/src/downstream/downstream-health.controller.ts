import { Controller, Get } from '@nestjs/common';
import { HealthResponseDto } from '@app/shared';
import { DownstreamHealthService } from './downstream-health.service';

/**
 * Public probe that demonstrates import-service -> transaction-service HTTP calls.
 */
@Controller('health')
export class DownstreamHealthController {
  constructor(
    private readonly downstreamHealthService: DownstreamHealthService,
  ) {}

  /**
   * Returns transaction-service health via inter-service HTTP.
   */
  @Get('downstream')
  async getDownstreamHealth(): Promise<HealthResponseDto> {
    return this.downstreamHealthService.getTransactionServiceHealth();
  }
}
