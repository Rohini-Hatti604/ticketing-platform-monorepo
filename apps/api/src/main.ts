import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    console.log('🔧 Starting NestJS application...');
    console.log('📝 DATABASE_URL:', process.env.DATABASE_URL ? '✅ Set' : '❌ NOT SET');
    console.log('📝 PORT:', process.env.PORT || '3001 (default)');
    
    const app = await NestFactory.create(AppModule);
    
    // Enable CORS for frontend communication
    app.enableCors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }));

    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🚀 NestJS server running on http://localhost:${port}`);
  } catch (error: any) {
    console.error('❌ Failed to start NestJS application:');
    console.error(error);
    if (error.code === 'EADDRINUSE') {
      console.error('\n💡 Port 3001 is already in use. Stop other servers first.');
    }
    process.exit(1);
  }
}

bootstrap();



