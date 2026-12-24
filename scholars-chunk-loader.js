/* CSSD 学者数据分片加载器
 * 策略：轻量索引（~1MB）+ 按学科分片（最大 ~1.2MB）
 * - 进入学者目录时先加载索引（可用于快速筛选/计数）
 * - 根据当前 disc 过滤只拉取对应分片；全部则并行拉取所有分片
 * - 组装为全局 S 后触发 renderSc
 */
(function(){
  var INDEX_SRC = 'scholars-index.js';
  var MANIFEST_SRC = 'scholars-manifest.json';
  var loadedChunks = {};
  var loading = {};
  var indexLoaded = false;
  var manifest = null;

  function loadScript(src){
    return new Promise(function(resolve, reject){
      if (document.querySelector('script[src="'+src+'"]')) {
        // already requested; wait a tick
        setTimeout(resolve, 50);
        return;
      }
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function(){ reject(new Error('load fail: '+src)); };
      document.head.appendChild(s);
    });
  }

  function loadJSON(src){
    return fetch(src).then(function(r){ return r.json(); });
  }

  function assembleS(discs){
    var all = [];
    (discs || Object.keys(loadedChunks)).forEach(function(d){
      var chunk = loadedChunks[d];
      if (chunk) all = all.concat(chunk);
    });
    window.S = all;
    return all;
  }

  window.ensureScholarsData = function(opts){
    opts = opts || {};
    var wanted = opts.disc ? [opts.disc] : null; // null = all

    return (manifest ? Promise.resolve(manifest) : loadJSON(MANIFEST_SRC).then(function(m){ manifest = m; return m; }))
      .then(function(){
        if (!indexLoaded) {
          return loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
        }
      })
      .then(function(){
        var discs = wanted || Object.keys(manifest.chunks);
        var pending = discs.filter(function(d){ return !loadedChunks[d] && !loading[d]; });
        pending.forEach(function(d){
          loading[d] = true;
          var file = manifest.chunks[d] && manifest.chunks[d].file;
          if (!file) return;
          loadScript(file).then(function(){
            // chunk file sets window.CSSD_SCHOLAR_CHUNK_XXX
            var key = 'CSSD_SCHOLAR_CHUNK_' + d.toUpperCase().replace(/-/g,'_');
            loadedChunks[d] = window[key] || [];
            delete loading[d];
          }).catch(function(){ delete loading[d]; });
        });
        // Wait until all wanted are loaded
        return new Promise(function(resolve){
          var check = function(){
            var ready = discs.every(function(d){ return loadedChunks[d]; });
            if (ready) resolve();
            else setTimeout(check, 40);
          };
          check();
        });
      })
      .then(function(){
        var discs = wanted || Object.keys(loadedChunks);
        assembleS(discs);
        try {
          var vw = document.getElementById('vw-scholars');
          if (typeof renderSc === 'function' && vw && vw.classList.contains('on')) {
            renderSc();
          }
        } catch(e){}
      })
      .catch(function(e){ console.warn('[CSSD] chunk load error', e); });
  };

  // Patch go() to trigger load
  function patchGo(){
    if (typeof window.go !== 'function' || window.go.__cssdChunkPatched) return false;
    var orig = window.go;
    window.go = function(name, opts){
      if (name === 'scholars' || name === 'scholar') {
        // Read current disc filter if any
        var disc = (typeof window.disc !== 'undefined') ? window.disc : '';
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

  // Idle preload of index only (small) so KPIs can use CSSD_SCHOLAR_INDEX.length
  function idle(){
    if (indexLoaded) return;
    loadScript(INDEX_SRC).then(function(){ indexLoaded = true; });
  }
  if (window.requestIdleCallback) requestIdleCallback(idle, {timeout: 4000});
  else setTimeout(idle, 3000);
})();
