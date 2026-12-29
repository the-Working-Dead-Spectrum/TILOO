import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { fileURLToPath } from 'node:url';
import { AppModule } from './app.module.js';
import { Rfc9457ExceptionFilter } from './shared/presentation/exceptions/rfc9457.exception.filter.js';

export async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.enableCors({
    origin: configService.get<string[]>('app.cors.origin') ?? [],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Authorization, Accept, X-MFA-Proof',
    credentials: true,
  });

  app.useGlobalFilters(new Rfc9457ExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger is only available in non-production environments (M-05)
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('TILOO API')
      .setDescription('Parental control platform backend API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(process.env.PORT ?? 3000);
}

// Only start the server when this file is run directly, not when imported in tests
const stripJs = (path: string) => path.replace(/\.js$/, '');
if (process.argv[1] && stripJs(fileURLToPath(import.meta.url)) === stripJs(process.argv[1])) {
  await bootstrap();
}
