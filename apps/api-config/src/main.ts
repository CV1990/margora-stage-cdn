import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, {
      abortOnError: false, // No abortar si hay errores de conexión a DB
    });
    
    // CORS dinámico basado en dominios registrados
    app.enableCors({
      origin: async (origin, callback) => {
        // En producción, esto se validará contra la DB
        // Por ahora permitimos todos los orígenes en desarrollo
        if (!origin || process.env.NODE_ENV === 'development') {
          callback(null, true);
        } else {
          // Aquí se validará contra la DB
          callback(null, true);
        }
      },
      credentials: true,
    });

    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
    }));

    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`API Config server running on: http://localhost:${port}/graphql`);
    console.log(`GraphQL Playground: http://localhost:${port}/graphql`);
    
    // Informar sobre el modo de operación
    if (!process.env.DB_PASSWORD) {
      console.log(`\nRunning in MOCK mode (no database required)`);
      console.log(`Using in-memory data. Set DB_PASSWORD to use PostgreSQL.\n`);
    } else {
      console.log(`\nRunning with PostgreSQL database\n`);
    }
  } catch (error) {
    console.error('❌ Error starting server:', error.message);
    if (error.message.includes('password') || error.message.includes('authentication')) {
      console.error('\n💡 Tip: Configure your PostgreSQL credentials:');
      console.error('   DB_HOST=localhost');
      console.error('   DB_PORT=5432');
      console.error('   DB_USERNAME=postgres');
      console.error('   DB_PASSWORD=your_password');
      console.error('   DB_DATABASE=margora_cdn\n');
    }
    process.exit(1);
  }
}

bootstrap();
