import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Componente base <mrg-stage>
 * Custom Element que encapsula secciones 3D
 */
@customElement('mrg-stage')
export class MrgStage extends LitElement {
  @property({ type: String }) section = '';

  static styles = css`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 500px;
    }

    .stage-container {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .canvas-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
    }

    .ui-container {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    ::slotted(*) {
      position: relative;
      z-index: 2;
    }
  `;

  render() {
    return html`
      <div class="stage-container">
        <div class="canvas-container" id="canvas-container"></div>
        <div class="ui-container">
          <slot></slot>
        </div>
      </div>
    `;
  }

  firstUpdated() {
    const canvasContainer = this.shadowRoot?.getElementById('canvas-container');
    if (canvasContainer) {
      // El módulo de la sección inyectará el canvas aquí
      canvasContainer.setAttribute('data-section', this.section);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mrg-stage': MrgStage;
  }
}
