import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import * as os from 'os';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip unknown properties from DTOs
      forbidNonWhitelisted: false, // allow unknown properties but strip them
      transform: true, // auto-transform types (string → number etc.)
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  app.setGlobalPrefix('api/v1');

  // ✅ Swagger setup
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Learning NestJS API')
    .setDescription('NestJS REST API documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // keep token after page refresh
    },
  });
  const port = config.get<number>('app.port') ?? 3000;
  const env = config.get<string>('app.env') ?? 'development';

  const isDev = env === 'development';
  const host = isDev ? 'localhost' : '0.0.0.0';
  const displayHost = isDev ? 'localhost' : getLocalIP();

  await app.listen(port, host);
  console.log(`🚀 App running on http://${displayHost}:${port}/api/v1`);
  console.log(`📚 Swagger docs on http://${displayHost}:${port}/api/docs`);
}
function getLocalIP(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

bootstrap();
