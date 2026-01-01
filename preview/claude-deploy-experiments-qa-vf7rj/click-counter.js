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
          padding: 10px 20px;
          cursor: pointer;
          border: 2px solid #333;
          border-radius: 4px;
          background: #f0f0f0;
        }
        button:hover {
          background: #e0e0e0;
        }
        button:active {
          background: #d0d0d0;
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
