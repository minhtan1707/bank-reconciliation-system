import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX } from '@app/shared';
import { AppModule } from './app.module';

/**
 * Bootstraps the transaction-service HTTP API.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  const port: number = Number(process.env.TRANSACTION_SERVICE_PORT ?? 3001);
  await app.listen(port);
}

void bootstrap();
