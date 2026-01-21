import { Injectable } from '@nestjs/common';
import { Domain } from './domain.entity';

/**
 * Servicio mock de Domain que funciona sin base de datos
 * Usa datos en memoria para desarrollo
 */
@Injectable()
export class DomainServiceMock {
  private domains: Map<string, Domain> = new Map();

  constructor() {
    // Datos de ejemplo para desarrollo
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // Dominio para localhost:5173 (Vite dev server común)
    const mockDomain: Domain = {
      id: 'mock-id-1',
      origin: 'http://localhost:5173',
      configuration: {
        hero: {
          title: 'Welcome to Margora Stage',
          subtitle: '3D Sections for Landing Pages',
          buttonText: 'Get Started',
          buttonLink: '#',
          backgroundColor: '#0a0a0a',
          cubeColor: '#00d4ff',
          cubeRotationSpeed: 0.01,
        },
      },
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Domain;

    this.domains.set(mockDomain.origin, mockDomain);

    // Dominio para localhost:3000
    const localhostDomain: Domain = {
      id: 'mock-id-2',
      origin: 'http://localhost:3000',
      configuration: {
        hero: {
          title: 'Mi Landing Page',
          subtitle: 'Bienvenido a mi sitio',
          buttonText: 'Comenzar',
          buttonLink: '#',
          backgroundColor: '#1a1a1a',
          cubeColor: '#ff6b6b',
          cubeRotationSpeed: 0.015,
        },
      },
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Domain;

    this.domains.set(localhostDomain.origin, localhostDomain);

    // Dominio genérico para cualquier localhost
    const genericLocalhost: Domain = {
      id: 'mock-id-3',
      origin: 'http://localhost',
      configuration: {
        hero: {
          title: 'Default Hero Section',
          subtitle: 'Default subtitle',
          buttonText: 'Click Me',
          buttonLink: '#',
          backgroundColor: '#0a0a0a',
          cubeColor: '#00d4ff',
          cubeRotationSpeed: 0.01,
        },
      },
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Domain;

    this.domains.set(genericLocalhost.origin, genericLocalhost);
  }

  async findByOrigin(origin: string): Promise<Domain | null> {
    const domain = this.domains.get(origin);
    if (!domain || !domain.active) {
      return null;
    }
    return { ...domain };
  }

  async create(origin: string, configuration: Record<string, any>): Promise<Domain> {
    const domain: Domain = {
      id: `mock-id-${Date.now()}`,
      origin,
      configuration,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Domain;

    this.domains.set(origin, domain);
    return { ...domain };
  }

  async updateConfiguration(origin: string, configuration: Record<string, any>): Promise<Domain> {
    const domain = await this.findByOrigin(origin);
    if (!domain) {
      throw new Error(`Domain ${origin} not found`);
    }
    domain.configuration = configuration;
    domain.updatedAt = new Date();
    this.domains.set(origin, domain);
    return { ...domain };
  }
}
