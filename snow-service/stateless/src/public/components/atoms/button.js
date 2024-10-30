class Button extends HTMLElement {
  static get observedAttributes() {
    return ['variant'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    const variant = this.getAttribute('variant') || 'primary';

    this.shadowRoot.innerHTML = `
      <style>
        button {
          padding: 10px 20px;
          font-size: 16px;
          border-radius: 5px;
          cursor: pointer;
          border: none;
          color: white;
          ${this.getButtonStyles(variant)}
        }
        
        button:hover {
          ${this.getButtonHoverStyles(variant)}
        }
      </style>
      <button><slot>Click me</slot></button>
    `;

    const button = this.shadowRoot.querySelector('button');
    if (button) {
      button.addEventListener('click', () => this.handleClick());
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'variant' && oldValue !== newValue) {
      this.render();
    }
  }

  getButtonStyles(variant) {
    switch (variant) {
      case 'secondary':
        return `background-color: #ccc; color: #333;`;
      case 'danger':
        return `background-color: #d9534f; color: white;`;
      default:
        return `background-color: #0079bf; color: white;`;
    }
  }

  getButtonHoverStyles(variant) {
    switch (variant) {
      case 'secondary':
        return `background-color: #aaa;`;
      case 'danger':
        return `background-color: #c9302c;`;
      default:
        return `background-color: #005f9e;`;
    }
  }

  handleClick() {
    const event = new CustomEvent('button-click', {
      bubbles: true,
      composed: true,
      detail: { message: 'Button clicked!' },
    });
    this.dispatchEvent(event);
  }
}

customElements.define('my-button', Button);

export default Button;
