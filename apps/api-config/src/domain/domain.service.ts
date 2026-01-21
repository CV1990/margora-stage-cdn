import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Domain } from './domain.entity';

@Injectable()
export class DomainService {
  constructor(
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
  ) {}

  async findByOrigin(origin: string): Promise<Domain | null> {
    return this.domainRepository.findOne({
      where: { origin, active: true },
    });
  }

  async create(origin: string, configuration: Record<string, any>): Promise<Domain> {
    const domain = this.domainRepository.create({ origin, configuration });
    return this.domainRepository.save(domain);
  }

  async updateConfiguration(origin: string, configuration: Record<string, any>): Promise<Domain> {
    const domain = await this.findByOrigin(origin);
    if (!domain) {
      throw new Error(`Domain ${origin} not found`);
    }
    domain.configuration = configuration;
    return this.domainRepository.save(domain);
  }
}
