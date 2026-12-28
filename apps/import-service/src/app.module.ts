import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { DownstreamModule } from './downstream/downstream.module';
import { HealthModule } from './health/health.module';

/**
 * Root module for the public import API.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    HealthModule,
    DownstreamModule,
    AuthModule,
  ],
})
export class AppModule {}
