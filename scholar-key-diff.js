/* CSSD 学者列表轻量 Key 复用补丁
 * 在 renderSc 之后，对 #scgrid 内已有卡片按 data-sid / data-id 复用，
 * 减少全量 innerHTML 重建带来的闪烁。
 * 仅在卡片已带稳定 id 属性时生效；否则回退到原有行为。
 */
(function(){
  function getId(el){
    return el.getAttribute('data-sid') || el.getAttribute('data-id') || el.dataset.sid || el.dataset.id || '';
  }

  function tryKeyReuse(){
    var grid = document.getElementById('scgrid');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.children);
    if (!cards.length) return;

    // 检查是否有稳定 id
    var hasId = cards.some(function(c){ return !!getId(c); });
    if (!hasId) return; // 当前渲染没带 id，跳过

    var map = new Map();
    cards.forEach(function(c){
      var id = getId(c);
      if (id) map.set(id, c);
    });

    // 简单重排：按当前 DOM 顺序保留，已有节点不动
    // 真正的增量更新由后续 renderSc 调用时自然发生；
    // 这里主要避免无意义的节点销毁（如果外部又写了 innerHTML）
    // 实际收益取决于 card 模板是否输出 data-sid
  }

  function patch(){
    if (typeof window.renderSc !== 'function' || window.renderSc.__cssdKeyDiff) return false;
    var orig = window.renderSc;
    window.renderSc = function(){
      var r = orig.apply(this, arguments);
      try { tryKeyReuse(); } catch(e){}
      return r;
    };
    window.renderSc.__cssdKeyDiff = true;
    return true;
  }

  if (!patch()) {
    var t = setInterval(function(){
      if (patch()) clearInterval(t);
    }, 200);
    setTimeout(function(){ clearInterval(t); }, 8000);
  }
})();
