import { GraphQLClient } from 'graphql-request';
import { ThreeJSLoader } from './three-loader';
import { ModuleLoader } from './module-loader';

const GET_SECTION_CONFIG = `
  query GetSectionConfig($origin: String!, $section: String!) {
    getSectionConfig(origin: $origin, section: $section)
  }
`;

interface GetSectionConfigResponse {
  getSectionConfig: string | null;
}

export class StageOrchestrator {
  private threeLoader: ThreeJSLoader;
  private moduleLoader: ModuleLoader;
  private configCache: Map<string, any> = new Map();

  constructor(private client: GraphQLClient, moduleBaseUrl?: string) {
    this.threeLoader = new ThreeJSLoader();
    this.moduleLoader = new ModuleLoader(moduleBaseUrl);
  }

  /**
   * Inicializa el orquestador y detecta los Custom Elements
   */
  init(): void {
    console.log('🎬 Margora Stage CDN Engine initialized');

    // Cargar Three.js de forma compartida
    this.threeLoader.load().then(() => {
      console.log('✅ Three.js loaded');
    });

    // Observar y procesar elementos <mrg-stage>
    this.observeStageElements();
  }

  /**
   * Observa los elementos <mrg-stage> en el DOM
   */
  private observeStageElements(): void {
    // Procesar elementos existentes
    this.processStageElements();

    // Observar nuevos elementos
    const observer = new MutationObserver(() => {
      this.processStageElements();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /**
   * Procesa todos los elementos <mrg-stage> encontrados
   */
  private processStageElements(): void {
    const elements = document.querySelectorAll('mrg-stage:not([data-initialized])');
    
    elements.forEach((element) => {
      const stageElement = element as HTMLElement;
      const section = stageElement.getAttribute('section');
      
      if (!section) {
        console.warn('mrg-stage element missing "section" attribute');
        return;
      }

      this.loadSection(stageElement, section);
      stageElement.setAttribute('data-initialized', 'true');
    });
  }

  /**
   * Carga una sección específica
   */
  private async loadSection(element: HTMLElement, section: string): Promise<void> {
    try {
      const origin = window.location.origin;
      const config = await this.getSectionConfig(origin, section);

      // Lazy load del módulo de la sección
      const module = await this.moduleLoader.loadModule(section);
      
      // Esperar a que Three.js esté cargado
      await this.threeLoader.load();

      // Inicializar el módulo con la configuración
      if (module && typeof module.init === 'function') {
        module.init(element, config, this.threeLoader.getThree());
      }
    } catch (error) {
      console.error(`Error loading section "${section}":`, error);
    }
  }

  /**
   * Obtiene la configuración de una sección desde el backend
   */
  private async getSectionConfig(origin: string, section: string): Promise<any> {
    const cacheKey = `${origin}:${section}`;
    
    if (this.configCache.has(cacheKey)) {
      return this.configCache.get(cacheKey);
    }

    try {
      const data = await this.client.request<GetSectionConfigResponse>(GET_SECTION_CONFIG, {
        origin,
        section,
      });

      const config = data.getSectionConfig ? JSON.parse(data.getSectionConfig) : null;
      
      if (config) {
        this.configCache.set(cacheKey, config);
      }

      return config || {};
    } catch (error) {
      console.error('Error fetching section config:', error);
      return {};
    }
  }
}
