import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from './config/config.module';
import { DomainModule } from './domain/domain.module';
import { join } from 'path';

// Determinar si usar base de datos (solo si hay contraseña configurada)
const useDatabase = !!process.env.DB_PASSWORD;

const typeOrmConfig = useDatabase
  ? [
      TypeOrmModule.forRoot({
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_DATABASE || 'margora_cdn',
        entities: [join(__dirname, '**', '*.entity.{ts,js}')],
        synchronize: process.env.NODE_ENV !== 'production',
        logging: process.env.NODE_ENV === 'development',
        retryAttempts: 1,
        retryDelay: 1000,
        autoLoadEntities: true,
      }),
    ]
  : [];

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
    }),
    ...typeOrmConfig,
    ConfigModule,
    DomainModule,
  ],
})
export class AppModule {}
