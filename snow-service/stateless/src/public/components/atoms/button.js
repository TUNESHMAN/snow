class Button extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = `
        <style>
          button {
            background-color: #0079bf;
            color: white;
            border: none;
            padding: 10px 20px;
            font-size: 16px;
            border-radius: 5px;
            cursor: pointer;
          }
          button:hover {
            background-color: #005f9e;
          }
        </style>
        <button><slot>Click me</slot></button>
      `;

      const button = this.shadowRoot.querySelector('button');
      if (button) {
        button.addEventListener('click', () => this.handleClick());
      }
    }
  }

  handleClick() {
    const event = new CustomEvent('button-click', {
      bubbles: true, // allows the event to bubble up the DOM
      composed: true, // allows the event to cross the shadow DOM boundary
      detail: { message: 'Button clicked!' },
    });
    this.dispatchEvent(event);
  }
}

customElements.define('my-button', Button);

export default Button;
