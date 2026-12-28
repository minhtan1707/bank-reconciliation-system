import { Controller, Get } from '@nestjs/common';
import { HealthResponseDto, SERVICE_NAME } from '@app/shared';

/**
 * Liveness endpoint for the transaction service.
 */
@Controller('health')
export class HealthController {
  /**
   * Returns the transaction service health payload.
   */
  @Get()
  getHealth(): HealthResponseDto {
    return {
      status: 'ok',
      service_name: SERVICE_NAME.TRANSACTION,
    };
  }
}
