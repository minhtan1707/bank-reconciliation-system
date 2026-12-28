import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DownstreamHealthController } from './downstream-health.controller';
import { DownstreamHealthService } from './downstream-health.service';

/**
 * Inter-service HTTP client module.
 */
@Module({
  imports: [HttpModule],
  controllers: [DownstreamHealthController],
  providers: [DownstreamHealthService],
})
export class DownstreamModule {}
