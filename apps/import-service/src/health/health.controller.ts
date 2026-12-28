import { Controller, Get } from '@nestjs/common';
import { HealthResponseDto, SERVICE_NAME } from '@app/shared';

/**
 * Liveness endpoint for the import service.
 */
@Controller('health')
export class HealthController {
  /**
   * Returns the import service health payload.
   */
  @Get()
  getHealth(): HealthResponseDto {
    return {
      status: 'ok',
      service_name: SERVICE_NAME.IMPORT,
    };
  }
}
