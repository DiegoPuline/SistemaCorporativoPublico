import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  app.setGlobalPrefix('api'); // suas rotas ficam /api/...
  // se quiser CORS explícito:
  // app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Minha API')
    .setDescription('Documentação da API com Swagger')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  // use o prefixo global para que o Swagger reflita /api/usuarios etc.
  SwaggerModule.setup('docs', app, document, { useGlobalPrefix: true });
  // Resultado: UI em /api/docs

  await app.listen(3000, '0.0.0.0'); // importante no Docker
  console.log(`🚀 API: http://localhost:3000/api`);
  console.log(`📚 Swagger: http://localhost:3000/api/docs`);
}
bootstrap();
