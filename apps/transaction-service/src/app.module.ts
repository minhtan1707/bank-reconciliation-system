import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';

/**
 * Root module for the transaction persistence API.
 * DatabaseModule is wired in a later session once PostgreSQL is required at boot.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    HealthModule,
  ],
})
export class AppModule {}
