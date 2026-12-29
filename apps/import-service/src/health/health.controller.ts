import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { HealthResponseDto, SERVICE_NAME } from '@app/shared';

/**
 * Liveness endpoint for the import service.
 */
@Public()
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
