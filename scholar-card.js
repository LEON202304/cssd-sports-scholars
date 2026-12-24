/* CSSD Scholar Card Web Component
 * Shadow DOM + ::part for controlled theming
 * Usage: <scholar-card></scholar-card> then el.scholar = {id, n, title, institution, ...}
 */
(function(){
  if (customElements.get('scholar-card')) return;

  class ScholarCard extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          :host { display: block; }
          [part="card"] {
            background: #fff;
            border: 1px solid #e1e7ef;
            border-radius: 12px;
            padding: 16px;
            font-family: inherit;
            box-shadow: 0 2px 8px rgba(10,42,67,.04);
          }
          [part="name"] {
            font-size: 1.15rem;
            font-weight: 700;
            color: #0A2A43;
            margin: 0 0 4px;
          }
          [part="title"] {
            font-size: .82rem;
            color: #5A6575;
            margin-bottom: 6px;
          }
          [part="inst"] {
            font-size: .78rem;
            color: #64748b;
          }
          [part="hat"] {
            display: inline-block;
            margin-top: 8px;
            padding: 2px 8px;
            border-radius: 999px;
            background: #C8A24B;
            color: #3a2606;
            font-size: .7rem;
            font-weight: 600;
          }
        </style>
        <div part="card">
          <div part="name"></div>
          <div part="title"></div>
          <div part="inst"></div>
          <span part="hat" hidden></span>
        </div>
      `;
      this._name = root.querySelector('[part="name"]');
      this._title = root.querySelector('[part="title"]');
      this._inst = root.querySelector('[part="inst"]');
      this._hat = root.querySelector('[part="hat"]');
    }

    set scholar(s) {
      if (!s) return;
      this._name.textContent = s.n || '';
      this._title.textContent = s.title || '';
      this._inst.textContent = s.institution || s.s || '';
      if (s.hasHat) {
        this._hat.hidden = false;
        this._hat.textContent = '帽子';
      } else {
        this._hat.hidden = true;
      }
      if (s.id) this.setAttribute('data-sid', s.id);
    }
  }

  customElements.define('scholar-card', ScholarCard);
})();
