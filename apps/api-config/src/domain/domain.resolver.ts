import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { DomainService } from './domain.service';
import { Domain as DomainEntity } from './domain.entity';
import { Domain } from './domain.graphql';

@Resolver(() => Domain)
export class DomainResolver {
  constructor(private readonly domainService: DomainService) {}

  @Query(() => Domain, { nullable: true })
  async getDomainConfig(
    @Args('origin') origin: string,
    @Context() context: any,
  ): Promise<Domain | null> {
    try {
      // Si no se proporciona origin, intentar obtenerlo del header
      const requestOrigin = origin || context.req?.headers?.origin;
      
      if (!requestOrigin) {
        throw new Error('Origin is required');
      }

      const domainEntity = await this.domainService.findByOrigin(requestOrigin);
      if (!domainEntity) {
        return null;
      }

      return {
        id: domainEntity.id,
        origin: domainEntity.origin,
        configuration: JSON.stringify(domainEntity.configuration),
        active: domainEntity.active,
        createdAt: domainEntity.createdAt,
        updatedAt: domainEntity.updatedAt,
      };
    } catch (error) {
      console.error('Error in getDomainConfig:', error.message);
      return null;
    }
  }

  @Query(() => String, { nullable: true })
  async getSectionConfig(
    @Args('origin') origin: string,
    @Args('section') section: string,
    @Context() context: any,
  ): Promise<string | null> {
    try {
      const requestOrigin = origin || context.req?.headers?.origin;
      
      if (!requestOrigin) {
        throw new Error('Origin is required');
      }

      const domain = await this.domainService.findByOrigin(requestOrigin);
      if (!domain) {
        return null;
      }

      const sectionConfig = domain.configuration[section];
      return sectionConfig ? JSON.stringify(sectionConfig) : null;
    } catch (error) {
      console.error('Error in getSectionConfig:', error.message);
      return null;
    }
  }
}
