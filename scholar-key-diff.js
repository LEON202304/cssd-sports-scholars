/* CSSD 学者列表轻量 Key 复用补丁 v2
 * 1. 在 renderSc 后扫描 #scgrid 卡片
 * 2. 若无 data-sid，则尝试用卡片内姓名匹配 window.S 注入
 * 3. 建立 Map 以便后续渲染复用（减少闪烁）
 */
(function(){
  function getId(el){
    return el.getAttribute('data-sid') || el.dataset.sid || '';
  }

  function injectIds(){
    var grid = document.getElementById('scgrid');
    if (!grid || !window.S || !window.S.length) return;
    var cards = grid.querySelectorAll('.sc2, .scholar-card, [class*="sc"]');
    if (!cards.length) cards = grid.children;
    var nameToId = {};
    window.S.forEach(function(s){
      if (s && s.n && s.id) nameToId[s.n] = s.id;
    });
    Array.prototype.forEach.call(cards, function(card){
      if (getId(card)) return;
      var nameEl = card.querySelector('.cn, .sc-name, h3, .sn-link') || card;
      var name = (nameEl.textContent || '').trim().split(/[\s·]/)[0];
      if (name && nameToId[name]) {
        card.setAttribute('data-sid', nameToId[name]);
      }
    });
  }

  function patch(){
    if (typeof window.renderSc !== 'function' || window.renderSc.__cssdKeyDiff) return false;
    var orig = window.renderSc;
    window.renderSc = function(){
      var r = orig.apply(this, arguments);
      try { injectIds(); } catch(e){}
      return r;
    };
    window.renderSc.__cssdKeyDiff = true;
    return true;
  }

  if (!patch()) {
    var tries = 0;
    var t = setInterval(function(){
      if (patch() || ++tries > 40) clearInterval(t);
    }, 200);
  }
})();
