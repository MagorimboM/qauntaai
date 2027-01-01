import '@/core/monitoring/monitoring.ts';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as express from 'express';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';

// Websites allowed to call this API from a browser.
// CHECK: these must match your real domain exactly (qauntaai vs quantaai).
const DEFAULT_ORIGINS = [
  'https://qauntaai.au',
  'https://www.qauntaai.au',
  'https://quantaai.vercel.app',
];

// Only allowed when NODE_ENV is not "production"
const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:3000'];

// Extra addresses can be added without a code change:
// set WEB_ORIGIN in DigitalOcean, comma separated (spaces are fine)
const EXTRA_ORIGINS =
  process.env.WEB_ORIGIN?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

const ALLOWED_ORIGINS = [
  ...DEFAULT_ORIGINS,
  ...(process.env.NODE_ENV === 'production' ? [] : DEV_ORIGINS),
  ...EXTRA_ORIGINS,
];

const ALLOWED_HEADERS = [
  'Accept',
  'Content-Type',
  'Authorization',
  'X-Requested-With',
  'clerk-db-jwt',
  'x-clerk-auth-status',
  'x-clerk-auth-reason',
  'x-clerk-clerk-db-jwt',
  'sentry-trace',
  'baggage',
];

const ALLOWED_METHODS = [
  'GET',
  'HEAD',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
];

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');

  // Clerk Webhook: Raw body parser must be mounted before global middleware/body parsers
  app.use('/api/auth/webhook', express.raw({ type: 'application/json' }));
  app.set('trust proxy', 1);

  // Native NestJS CORS (handles origin verification and preflight OPTIONS)
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server, curl, Postman) or listed origins
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }

      console.warn(`[CORS Blocked Origin]: ${origin}`);
      // Returning false blocks the request without throwing a 500
      return callback(null, false);
    },
    credentials: true,
    methods: ALLOWED_METHODS,
    allowedHeaders: ALLOWED_HEADERS,
    optionsSuccessStatus: 200,
  });

  // Global DTO Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(
    `API listening on port ${port} (${process.env.NODE_ENV ?? 'development'}). Allowed origins: ${ALLOWED_ORIGINS.join(', ')}`,
  );
}

bootstrap();