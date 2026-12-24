/* CSSD Scholar Card v3 — CSS variables theming + slots + ::part
 * External can override:
 *   --sc-card-bg, --sc-card-border, --sc-name-color,
 *   --sc-meta-color, --sc-hat-bg, --sc-hat-color, --sc-radius
 */
(function(){
  if (customElements.get('scholar-card')) {
    // already defined; force re-define not possible, so just return
    return;
  }

  class ScholarCard extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          :host {
            display: block;
            --sc-card-bg: #fff;
            --sc-card-border: #e1e7ef;
            --sc-name-color: #0A2A43;
            --sc-meta-color: #5A6575;
            --sc-hat-bg: #C8A24B;
            --sc-hat-color: #3a2606;
            --sc-radius: 12px;
          }
          :host-context(.cssd-light),
          :host-context(html.cssd-light) {
            --sc-card-bg: #ffffff;
            --sc-card-border: rgba(10,42,67,.08);
            --sc-name-color: #0A2A43;
            --sc-meta-color: #5A6575;
          }
          [part="card"] {
            background: var(--sc-card-bg);
            border: 1px solid var(--sc-card-border);
            border-radius: var(--sc-radius);
            padding: 16px;
            font-family: inherit;
            box-shadow: 0 2px 8px rgba(10,42,67,.04);
          }
          [part="name"] {
            font-size: 1.15rem;
            font-weight: 700;
            color: var(--sc-name-color);
            margin: 0 0 4px;
          }
          [part="title"],
          [part="inst"] {
            font-size: .82rem;
            color: var(--sc-meta-color);
            margin-bottom: 4px;
          }
          [part="hat"] {
            display: inline-block;
            margin-top: 8px;
            padding: 2px 8px;
            border-radius: 999px;
            background: var(--sc-hat-bg);
            color: var(--sc-hat-color);
            font-size: .7rem;
            font-weight: 600;
          }
          .slots { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
          ::slotted([slot="note"]) {
            font-size: .75rem;
            color: var(--sc-meta-color);
            font-style: italic;
          }
          ::slotted([slot="actions"]) {
            align-self: flex-start;
            font-size: .75rem;
            padding: 4px 10px;
            border-radius: 6px;
            border: 1px solid var(--sc-card-border);
            background: var(--sc-card-bg);
            color: var(--sc-name-color);
            cursor: pointer;
          }
        </style>
        <div part="card">
          <div part="name"></div>
          <div part="title"></div>
          <div part="inst"></div>
          <span part="hat" hidden></span>
          <div class="slots">
            <slot name="note"></slot>
            <slot name="actions"></slot>
          </div>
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
