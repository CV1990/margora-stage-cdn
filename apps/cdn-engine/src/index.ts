/**
 * Margora Stage CDN Engine
 * Orchestrator para inyectar secciones 3D en landing pages
 */

import { GraphQLClient } from 'graphql-request';
import { StageOrchestrator } from './orchestrator';

// Instancia global del orquestador
let orchestratorInstance: StageOrchestrator | null = null;

/**
 * Inicializa el CDN Engine
 * @param apiUrl URL del backend GraphQL
 * @param moduleBaseUrl URL base para cargar módulos (opcional)
 */
export function initMargoraStage(
  apiUrl: string = 'http://localhost:3000/graphql',
  moduleBaseUrl?: string
): void {
  if (orchestratorInstance) {
    console.warn('Margora Stage CDN already initialized');
    return;
  }

  const client = new GraphQLClient(apiUrl, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  orchestratorInstance = new StageOrchestrator(client, moduleBaseUrl);
  orchestratorInstance.init();
}

/**
 * Auto-inicialización si se ejecuta directamente
 * Solo se ejecuta si no se ha inicializado manualmente y no estamos en file://
 */
if (typeof window !== 'undefined' && !orchestratorInstance) {
  // Solo auto-inicializar si el HTML se sirve desde HTTP/HTTPS (no file://)
  // Cuando se abre desde file://, se debe llamar manualmente con moduleBaseUrl
  if (window.location.protocol !== 'file:') {
    // Obtener la URL de la API desde el atributo data-api del script o usar default
    const scriptTag = document.currentScript as HTMLScriptElement;
    const apiUrl = scriptTag?.dataset?.api || 'http://localhost:3000/graphql';
    
    // Esperar a que el DOM esté listo
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initMargoraStage(apiUrl));
    } else {
      initMargoraStage(apiUrl);
    }
  }
}

export { StageOrchestrator };
