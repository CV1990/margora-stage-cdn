import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Domain } from './domain.entity';
import { DomainService } from './domain.service';
import { DomainServiceMock } from './domain.service.mock';
import { DomainResolver } from './domain.resolver';

// Determinar si usar base de datos o mock
// Si no hay DB_PASSWORD configurado, usar mock automáticamente
const useDatabase = !!process.env.DB_PASSWORD;

@Module({
  imports: useDatabase ? [TypeOrmModule.forFeature([Domain])] : [],
  providers: [
    {
      provide: DomainService,
      useClass: useDatabase ? DomainService : DomainServiceMock,
    },
    DomainResolver,
  ],
  exports: [DomainService],
})
export class DomainModule {}
