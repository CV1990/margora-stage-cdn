/**
 * Hero Module
 * Módulo de sección Hero con escena 3D básica
 */

export interface HeroConfig {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundColor?: string;
  cubeColor?: string;
  cubeRotationSpeed?: number;
}

export function init(element: HTMLElement, config: HeroConfig, THREE: any): void {
  const heroModule = new HeroModule(element, config, THREE);
  heroModule.init();
}

export class HeroModule {
  private scene: any;
  private camera: any;
  private renderer: any;
  private cube: any;
  private animationId: number | null = null;

  constructor(
    private element: HTMLElement,
    private config: HeroConfig,
    private THREE: any
  ) {}

  init(): void {
    this.setupScene();
    this.createCube();
    this.createUI();
    this.animate();
    this.handleResize();
  }

  private setupScene(): void {
    const canvasContainer = this.element.shadowRoot?.getElementById('canvas-container') ||
                           this.element.querySelector('[data-section="hero"]') ||
                           this.element;

    const width = canvasContainer.clientWidth || window.innerWidth;
    const height = canvasContainer.clientHeight || window.innerHeight || 600;

    // Escena
    this.scene = new this.THREE.Scene();
    this.scene.background = new this.THREE.Color(
      this.config.backgroundColor || '#0a0a0a'
    );

    // Cámara
    this.camera = new this.THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.z = 5;

    // Renderer
    this.renderer = new this.THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // Agregar canvas al contenedor
    if (canvasContainer instanceof HTMLElement) {
      canvasContainer.appendChild(this.renderer.domElement);
    }
  }

  private createCube(): void {
    const geometry = new this.THREE.BoxGeometry(2, 2, 2);
    const material = new this.THREE.MeshStandardMaterial({
      color: this.config.cubeColor || '#00d4ff',
      metalness: 0.7,
      roughness: 0.3,
    });

    this.cube = new this.THREE.Mesh(geometry, material);
    this.scene.add(this.cube);

    // Luz
    const ambientLight = new this.THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new this.THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    this.scene.add(directionalLight);
  }

  private createUI(): void {
    const uiContainer = this.element.shadowRoot?.querySelector('.ui-container') ||
                       this.element.querySelector('.ui-container') ||
                       this.element;

    if (!(uiContainer instanceof HTMLElement)) return;

    const title = this.config.title || 'Welcome to Margora Stage';
    const subtitle = this.config.subtitle || '3D Sections for Landing Pages';
    const buttonText = this.config.buttonText || 'Get Started';
    const buttonLink = this.config.buttonLink || '#';

    uiContainer.innerHTML = `
      <div style="
        text-align: center;
        color: white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        padding: 2rem;
        max-width: 800px;
      ">
        <h1 style="
          font-size: 3.5rem;
          font-weight: 700;
          margin: 0 0 1rem 0;
          text-shadow: 0 2px 10px rgba(0,0,0,0.3);
        ">${title}</h1>
        <p style="
          font-size: 1.25rem;
          margin: 0 0 2rem 0;
          opacity: 0.9;
        ">${subtitle}</p>
        <a href="${buttonLink}" style="
          display: inline-block;
          padding: 1rem 2.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          font-size: 1.1rem;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(102, 126, 234, 0.6)'" 
           onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(102, 126, 234, 0.4)'">
          ${buttonText}
        </a>
      </div>
    `;
  }

  private animate(): void {
    const rotationSpeed = this.config.cubeRotationSpeed || 0.01;

    const animate = () => {
      this.animationId = requestAnimationFrame(animate);

      if (this.cube) {
        this.cube.rotation.x += rotationSpeed;
        this.cube.rotation.y += rotationSpeed;
      }

      this.renderer.render(this.scene, this.camera);
    };

    animate();
  }

  private handleResize(): void {
    window.addEventListener('resize', () => {
      const canvasContainer = this.element.shadowRoot?.getElementById('canvas-container') ||
                             this.element.querySelector('[data-section="hero"]') ||
                             this.element;

      const width = canvasContainer.clientWidth || window.innerWidth;
      const height = canvasContainer.clientHeight || window.innerHeight || 600;

      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });
  }

  destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
