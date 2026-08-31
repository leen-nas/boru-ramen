import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // The frontend (Next.js dev server) runs on a different port, so without
  // CORS the browser blocks every fetch() call from client components —
  // server-rendered fetches wouldn't be affected (CORS is a browser thing),
  // but client-side login/checkout/etc. calls need this.
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3001',
  });

  // Global validation for every incoming request body/query:
  // - whitelist: strips properties not declared on the DTO
  // - forbidNonWhitelisted: rejects requests that include unknown properties
  //   (instead of silently dropping them) so typos surface immediately
  // - transform: converts payloads into real DTO class instances and
  //   coerces primitives (e.g. query string "20" -> number 20), which is
  //   what makes @Type(() => Number) in QueryMenuItemDto work
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Ensures validation errors, 404s, 409s, and unexpected 500s all come
  // back in the same JSON shape (see http-exception.filter.ts).
  app.useGlobalFilters(new HttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Boru Ramen API')
    .setDescription(
      'Menu management API for the Boru Ramen restaurant app.\n\n' +
        'To call protected endpoints: POST /auth/login (or /auth/register) to get an ' +
        '`accessToken`, then click the "Authorize" button below and paste it in as ' +
        '`<token>` (no need to type "Bearer ", Swagger adds that for you).',
    )
    .setVersion('1.0')
    .addTag('auth', 'Registration and login')
    .addTag('users', 'Your own profile and saved addresses')
    .addTag('menu', 'Menu items (dishes)')
    .addTag('categories', 'Menu categories')
    .addTag('orders', 'Placing and managing orders')
    .addTag('reservations', 'Booking and managing table reservations')
    // Registers a reusable "bearer" security scheme named 'access-token'.
    // Controllers reference it with @ApiBearerAuth('access-token') to show
    // a lock icon and include the token on "Try it out" requests.
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
