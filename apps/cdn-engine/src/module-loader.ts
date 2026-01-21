/**
 * Cargador de módulos lazy para secciones
 */

export class ModuleLoader {
  private moduleCache: Map<string, any> = new Map();
  private baseUrl: string;

  constructor(baseUrl: string = '') {
    // Si se proporciona una baseUrl explícita HTTP/HTTPS, usarla siempre
    if (baseUrl && (baseUrl.startsWith('http://') || baseUrl.startsWith('https://'))) {
      this.baseUrl = baseUrl;
      console.log(`ModuleLoader initialized with baseUrl: ${baseUrl}`);
    } else {
      // Intentar detectar automáticamente solo si no se proporcionó una
      const detectedUrl = this.getBaseUrl();
      // Solo usar la URL detectada si es HTTP/HTTPS
      if (detectedUrl && (detectedUrl.startsWith('http://') || detectedUrl.startsWith('https://'))) {
        this.baseUrl = detectedUrl;
        console.log(`ModuleLoader auto-detected baseUrl: ${detectedUrl}`);
      } else {
        // Si no hay URL válida, dejar vacío y mostrar error más claro
        this.baseUrl = '';
        if (baseUrl) {
          console.warn(`ModuleLoader: Invalid baseUrl provided: "${baseUrl}". Expected http:// or https:// URL.`);
        }
      }
    }
  }

  /**
   * Obtiene la URL base desde el script actual
   */
  private getBaseUrl(): string {
    if (typeof window === 'undefined') {
      return '';
    }

    // Si estamos en file://, no podemos usar file:// para cargar módulos
    // En este caso, necesitamos que se pase explícitamente la URL base
    if (window.location.protocol === 'file:') {
      console.warn('Opening HTML from file:// - make sure to pass moduleBaseUrl parameter');
      return '';
    }

    const script = document.currentScript as HTMLScriptElement;
    if (script?.src) {
      const url = new URL(script.src, window.location.href);
      return url.origin + url.pathname.substring(0, url.pathname.lastIndexOf('/'));
    }

    // Fallback: usar la ubicación actual (solo si es HTTP/HTTPS)
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin;
    }

    return '';
  }

  /**
   * Carga un módulo de sección de forma lazy
   */
  async loadModule(section: string): Promise<any> {
    if (this.moduleCache.has(section)) {
      return this.moduleCache.get(section);
    }

    try {
      // Si no hay baseUrl configurada, no podemos cargar módulos
      if (!this.baseUrl || this.baseUrl.startsWith('file://')) {
        console.error(`Cannot load module: baseUrl is not set or is file://. Please provide a valid HTTP URL.`);
        console.error(`Current baseUrl: ${this.baseUrl}`);
        return null;
      }

      // Construir la URL del módulo
      // En desarrollo con Vite: http://localhost:517X/src/hero/index.ts
      // En producción: desde CDN compilado
      let moduleUrl: string;
      
      // Detectar si es un servidor Vite de desarrollo (cualquier puerto localhost)
      if (this.baseUrl.includes('localhost:') && !this.baseUrl.includes('/dist/')) {
        // Modo desarrollo: usar Vite dev server
        moduleUrl = `${this.baseUrl}/src/hero/index.ts`;
      } else if (this.baseUrl.includes('/dist/') || this.baseUrl.includes('/packages/')) {
        // Modo producción: usar archivos compilados
        moduleUrl = `${this.baseUrl}/packages/ui-components/dist/${section}.js`;
      } else {
        // Asumir que es un servidor de desarrollo
        moduleUrl = `${this.baseUrl}/src/hero/index.ts`;
      }
      
      console.log(`Loading module from: ${moduleUrl}`);
      
      // Dynamic import del módulo desde URL
      const module = await import(moduleUrl);
      
      this.moduleCache.set(section, module);
      return module;
    } catch (error) {
      console.error(`Error loading module for section "${section}":`, error);
      console.error(`Tried to load from baseUrl: ${this.baseUrl}`);
      return null;
    }
  }
}
