/* CSSD 学者数据分片加载器 v2
 * 策略：轻量索引 + 按学科分片，大分片再按体积二次拆分（目标 ≤~540KB）
 * - 进入学者目录时先确保索引可用
 * - 根据当前 disc 只拉取该学科的子分片（并行）
 * - 全部视图则并行拉取所有分片
 * - 组装为全局 S 后触发 renderSc；支持增量回调
 */
(function(){
  var INDEX_SRC = 'scholars-index.js';
  var MANIFEST_SRC = 'scholars-manifest.json';
  var loadedChunks = {};
  var loading = {};
  var indexLoaded = false;
  var manifest = null;
  var discToKeys = null; // built from manifest.parent

  function loadScript(src){
    return new Promise(function(resolve, reject){
      var existing = document.querySelector('script[src="'+src+'"]');
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') return resolve();
        existing.addEventListener('load', function(){ resolve(); }, {once:true});
        existing.addEventListener('error', function(){ reject(new Error('load fail: '+src)); }, {once:true});
        return;
      }
      var s = document.createElement('script');
      s.src = src;
      s.onload = function(){ s.setAttribute('data-loaded','1'); resolve(); };
      s.onerror = function(){ reject(new Error('load fail: '+src)); };
      document.head.appendChild(s);
    });
  }

  function loadJSON(src){
    return fetch(src).then(function(r){ if(!r.ok) throw new Error(src); return r.json(); });
  }

  function buildDiscMap(m){
    var map = {};
    Object.keys(m.chunks).forEach(function(key){
      var parent = (m.chunks[key].parent) || key;
      if (!map[parent]) map[parent] = [];
      map[parent].push(key);
    });
    return map;
  }

  function assembleS(keys){
    var all = [];
    (keys || Object.keys(loadedChunks)).forEach(function(k){
      var chunk = loadedChunks[k];
      if (chunk && chunk.length) all = all.concat(chunk);
    });
    window.S = all;
    return all;
  }

  function keysFor(wantedDisc){
    if (!wantedDisc) return Object.keys(manifest.chunks);
    return discToKeys[wantedDisc] || [wantedDisc];
  }

  window.ensureScholarsData = function(opts){
    opts = opts || {};
    var wantedDisc = opts.disc || null;

    return (manifest ? Promise.resolve(manifest) : loadJSON(MANIFEST_SRC).then(function(m){
      manifest = m;
      discToKeys = buildDiscMap(m);
      return m;
    }))
    .then(function(){
      if (!indexLoaded) return loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
    })
    .then(function(){
      var keys = keysFor(wantedDisc);
      var pending = keys.filter(function(k){ return !loadedChunks[k] && !loading[k]; });
      var promises = pending.map(function(k){
        loading[k] = true;
        var file = manifest.chunks[k] && manifest.chunks[k].file;
        if (!file) { delete loading[k]; return Promise.resolve(); }
        return loadScript(file).then(function(){
          var varName = 'CSSD_SCHOLAR_CHUNK_' + k.toUpperCase().replace(/-/g,'_');
          loadedChunks[k] = window[varName] || [];
          delete loading[k];
        }).catch(function(e){
          delete loading[k];
          console.warn('[CSSD] chunk failed', k, e);
        });
      });
      return Promise.all(promises).then(function(){ return keys; });
    })
    .then(function(keys){
      assembleS(keys);
      try {
        var vw = document.getElementById('vw-scholars');
        if (typeof renderSc === 'function' && vw && vw.classList.contains('on')) {
          renderSc();
        }
      } catch(e){}
      return window.S;
    })
    .catch(function(e){ console.warn('[CSSD] ensureScholarsData error', e); });
  };

  // Expose for disc filter buttons to call directly
  window.loadScholarDisc = function(disc){
    return window.ensureScholarsData({disc: disc || null});
  };

  // Patch go()
  function patchGo(){
    if (typeof window.go !== 'function' || window.go.__cssdChunkPatched) return false;
    var orig = window.go;
    window.go = function(name, opts){
      if (name === 'scholars' || name === 'scholar') {
        var disc = (typeof window.disc !== 'undefined' && window.disc) ? window.disc : '';
        window.ensureScholarsData(disc ? {disc: disc} : {});
      }
      return orig.apply(this, arguments);
    };
    window.go.__cssdChunkPatched = true;
    return true;
  }
  if (!patchGo()) {
    var tries = 0;
    var t = setInterval(function(){ if (patchGo() || ++tries > 50) clearInterval(t); }, 100);
  }

  // Also patch sD if present so disc chip clicks load the right chunks
  function patchSD(){
    if (typeof window.sD !== 'function' || window.sD.__cssdPatched) return false;
    var orig = window.sD;
    window.sD = function(el, disc){
      var r = orig.apply(this, arguments);
      if (disc) window.ensureScholarsData({disc: disc});
      else window.ensureScholarsData({});
      return r;
    };
    window.sD.__cssdPatched = true;
    return true;
  }
  var sdTries = 0;
  var sdTimer = setInterval(function(){
    if (patchSD() || ++sdTries > 40) clearInterval(sdTimer);
  }, 150);

  // Idle: preload index only
  function idle(){
    if (indexLoaded) return;
    loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
  }
  if (window.requestIdleCallback) requestIdleCallback(idle, {timeout: 4000});
  else setTimeout(idle, 3000);
})();
