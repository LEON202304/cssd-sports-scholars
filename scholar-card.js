/* CSSD Scholar Card Web Component v2
 * Shadow DOM + ::part + named slots (note, actions)
 * Usage:
 *   <scholar-card>
 *     <span slot="note">重点关注</span>
 *     <button slot="actions">对比</button>
 *   </scholar-card>
 *   el.scholar = {id, n, title, institution, hasHat, ...}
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
          .slots { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
          ::slotted([slot="note"]) {
            font-size: .75rem;
            color: #64748b;
            font-style: italic;
          }
          ::slotted([slot="actions"]) {
            align-self: flex-start;
            font-size: .75rem;
            padding: 4px 10px;
            border-radius: 6px;
            border: 1px solid #e1e7ef;
            background: #f8fafc;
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
