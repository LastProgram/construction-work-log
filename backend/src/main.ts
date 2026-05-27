import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ApiErrorCode, createBadRequestApiError } from './common/api-error';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: () =>
        createBadRequestApiError(ApiErrorCode.ValidationError)
    })
  );

  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000'
  });

  const port = process.env.PORT ?? 3001;

  await app.listen(port);
}

void bootstrap();
