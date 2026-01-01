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
      this.animateClick();
    });
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        @keyframes countPop {
          0% { transform: scale(1); }
          50% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
        button {
          font-size: 16px;
          padding: 12px 24px;
          cursor: pointer;
          border: none;
          border-radius: 25px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          font-weight: 600;
          box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);
          transition: all 0.2s ease;
        }
        button:hover {
          box-shadow: 0 6px 12px rgba(16, 185, 129, 0.4);
          background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
        }
        button:active {
          box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);
        }
        button.clicking {
          animation: pulse 0.2s ease;
        }
        #count {
          display: inline-block;
        }
        #count.pop {
          animation: countPop 0.2s ease;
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

  animateClick() {
    const button = this.shadowRoot.querySelector('button');
    const count = this.shadowRoot.getElementById('count');

    button.classList.add('clicking');
    count.classList.add('pop');

    setTimeout(() => {
      button.classList.remove('clicking');
      count.classList.remove('pop');
    }, 200);
  }
}

customElements.define('click-counter', ClickCounter);
