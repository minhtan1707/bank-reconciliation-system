import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { DownstreamModule } from './downstream/downstream.module';
import { HealthModule } from './health/health.module';
import { ImportModule } from './import/import.module';

/**
 * Root module for the public import API.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    AuthenticationModule.forRoot({}),
    DatabaseModule,
    HealthModule,
    DownstreamModule,
    AuthModule,
    ImportModule,
  ],
})
export class AppModule {}
