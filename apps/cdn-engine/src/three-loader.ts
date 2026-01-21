/**
 * Cargador compartido de Three.js
 * Asegura que Three.js se carga una sola vez
 */

export class ThreeJSLoader {
  private threePromise: Promise<any> | null = null;
  private threeInstance: any = null;

  /**
   * Carga Three.js de forma lazy y compartida
   */
  async load(): Promise<any> {
    if (this.threeInstance) {
      return this.threeInstance;
    }

    if (!this.threePromise) {
      this.threePromise = this.loadThreeJS();
    }

    this.threeInstance = await this.threePromise;
    return this.threeInstance;
  }

  /**
   * Obtiene la instancia de Three.js (si ya está cargada)
   */
  getThree(): any {
    return this.threeInstance;
  }

  /**
   * Carga Three.js dinámicamente
   */
  private async loadThreeJS(): Promise<any> {
    // Si Three.js ya está en el global scope, usarlo
    if (typeof window !== 'undefined' && (window as any).THREE) {
      return (window as any).THREE;
    }

    // Cargar desde CDN
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js';
      script.onload = () => {
        const THREE = (window as any).THREE;
        if (THREE) {
          resolve(THREE);
        } else {
          reject(new Error('Three.js failed to load'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load Three.js'));
      document.head.appendChild(script);
    });
  }
}
