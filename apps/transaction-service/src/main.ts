import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX, logHttpRequest, SERVICE_NAME } from '@app/shared';
import { AppModule } from './app.module';

/**
 * Bootstraps the transaction-service HTTP API.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.use(logHttpRequest);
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
  Logger.log(
    `${SERVICE_NAME.TRANSACTION} is running at http://localhost:${port}/${API_PREFIX}`,
    'Bootstrap',
  );
}

void bootstrap();
