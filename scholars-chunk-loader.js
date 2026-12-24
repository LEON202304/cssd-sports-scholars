/* CSSD 学者数据分片加载器 v3
 * 增量渲染 + 请求世代号（generation）防竞态
 * - 每个 ensureScholarsData 调用分配唯一 generation
 * - 分片回调与最终渲染仅在 generation 仍有效时执行
 * - 快速切换筛选时，旧请求的结果会被丢弃
 */
(function(){
  var INDEX_SRC = 'scholars-index.js';
  var MANIFEST_SRC = 'scholars-manifest.json';
  var loadedChunks = {};
  var loading = {};
  var indexLoaded = false;
  var manifest = null;
  var discToKeys = null;
  var currentGen = 0; // 请求世代号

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

  function isScholarsViewActive(){
    var vw = document.getElementById('vw-scholars');
    return vw && vw.classList.contains('on');
  }

  function safeRender(){
    try {
      if (typeof renderSc === 'function' && isScholarsViewActive()) {
        renderSc();
      }
    } catch(e){}
  }

  function keysFor(wantedDisc){
    if (!wantedDisc) return Object.keys(manifest.chunks);
    return discToKeys[wantedDisc] || [wantedDisc];
  }

  window.ensureScholarsData = function(opts){
    opts = opts || {};
    var wantedDisc = opts.disc || null;
    var gen = ++currentGen; // 新请求世代

    return (manifest ? Promise.resolve(manifest) : loadJSON(MANIFEST_SRC).then(function(m){
      if (gen !== currentGen) return; // 已被更新请求取代
      manifest = m;
      discToKeys = buildDiscMap(m);
      return m;
    }))
    .then(function(){
      if (gen !== currentGen) return;
      if (!indexLoaded) return loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
    })
    .then(function(){
      if (gen !== currentGen) return;
      var keys = keysFor(wantedDisc);
      var pending = keys.filter(function(k){ return !loadedChunks[k] && !loading[k]; });

      var promises = pending.map(function(k){
        loading[k] = true;
        var file = manifest.chunks[k] && manifest.chunks[k].file;
        if (!file) { delete loading[k]; return Promise.resolve(); }
        return loadScript(file).then(function(){
          // 世代检查：过期则丢弃
          if (gen !== currentGen) { delete loading[k]; return; }
          var varName = 'CSSD_SCHOLAR_CHUNK_' + k.toUpperCase().replace(/-/g,'_');
          loadedChunks[k] = window[varName] || [];
          delete loading[k];
          // 增量：分片到达即组装并尝试渲染
          assembleS(keys);
          safeRender();
        }).catch(function(e){
          delete loading[k];
          if (gen === currentGen) console.warn('[CSSD] chunk failed', k, e);
        });
      });

      return Promise.all(promises).then(function(){
        if (gen !== currentGen) return null;
        return keys;
      });
    })
    .then(function(keys){
      if (gen !== currentGen || !keys) return;
      assembleS(keys);
      safeRender();
      return window.S;
    })
    .catch(function(e){
      if (gen === currentGen) console.warn('[CSSD] ensureScholarsData error', e);
    });
  };

  window.loadScholarDisc = function(disc){
    return window.ensureScholarsData({disc: disc || null});
  };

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

  function idle(){
    if (indexLoaded) return;
    loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
  }
  if (window.requestIdleCallback) requestIdleCallback(idle, {timeout: 4000});
  else setTimeout(idle, 3000);
})();
