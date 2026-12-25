
(function(){
  // 研发示例默认不渲染：仅当显式带 ?demo=card 时展示，避免示例板块出现在生产首页
  if (new URLSearchParams(location.search).get('demo') !== 'card') return;
  function demo(){
    var host = document.getElementById('scholar-card-demo');
    var grid = document.getElementById('scholar-card-demo-grid');
    if (!host || !grid || !window.S || !window.S.length) return;
    host.style.display = 'block';
    var sample = window.S.slice(0, 4);
    grid.innerHTML = '';
    sample.forEach(function(s, i){
      var el = document.createElement('scholar-card');
      el.scholar = s;
      if (i === 0) {
        var note = document.createElement('span');
        note.slot = 'note';
        note.textContent = '重点关注';
        el.appendChild(note);
      }
      if (i === 1) {
        var btn = document.createElement('button');
        btn.slot = 'actions';
        btn.textContent = '对比';
        btn.onclick = function(){ alert('对比：' + (s.n||'')); };
        el.appendChild(btn);
      }
      grid.appendChild(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(demo, 800); });
  else setTimeout(demo, 800);
  // also try after data loads
  var tries = 0;
  var t = setInterval(function(){
    if (window.S && window.S.length) { demo(); clearInterval(t); }
    if (++tries > 30) clearInterval(t);
  }, 500);
})();
