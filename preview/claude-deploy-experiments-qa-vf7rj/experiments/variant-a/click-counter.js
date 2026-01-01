class ClickCounter extends HTMLElement {
  constructor() {
    super();
    this.count = 0;
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.shadowRoot.querySelector('button').addEventListener('click', () => {
      this.count++;
      this.updateLabel();
    });
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        button {
          font-size: 16px;
          padding: 12px 24px;
          cursor: pointer;
          border: none;
          border-radius: 8px;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          font-weight: 600;
          box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
          transition: transform 0.1s, box-shadow 0.1s;
        }
        button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(59, 130, 246, 0.4);
        }
        button:active {
          transform: translateY(0);
          box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
        }
      </style>
      <button>
        Clicks: <span id="count">${this.count}</span>
      </button>
    `;
  }

  updateLabel() {
    this.shadowRoot.getElementById('count').textContent = this.count;
  }
}

customElements.define('click-counter', ClickCounter);
