/* CSSD 学者数据分片加载器 v5
 * - 请求世代号（generation）防竞态
 * - 增量渲染 + 防抖（80ms），避免多分片同时到达时连续重绘
 * - 索引可在本加载器之前由 HTML 同步加载；分片按 id 原地补全合并到 window.S
 * - 提供 window.ensureScholarDetail(id)：按 id 定位记录，缺详情字段时补加载对应分片
 */
(function(){
  var INDEX_SRC = 'scholars-index.js';
  var MANIFEST_SRC = 'scholars-manifest.json?v=20261231a';
  var loadedChunks = {};
  var loading = {};
  var indexLoaded = false;
  var manifest = null;
  var discToKeys = null;
  var currentGen = 0;
  var renderTimer = null;

  function loadScript(src, readyTest){
    return new Promise(function(resolve, reject){
      var existing = document.querySelector('script[src="'+src+'"],script[src^="'+src+'?"]');
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') return resolve();
        // 脚本此前已由 HTML 同步加载并执行：就绪全局已存在则直接放行
        if (typeof readyTest === 'function' && readyTest()) {
          existing.setAttribute('data-loaded','1');
          return resolve();
        }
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

  function indexReady(){ return !!window.CSSD_SCHOLAR_INDEX; }

  // 空值判定：undefined / null / 空串 / 空数组 视为未提供
  function _isEmpty(v){
    return v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);
  }

  // 残缺的英文名（如“w家斌”，拼音转换不全留下的）不采用
  function _brokenEn(v){ return /[\u3400-\u9fff]/.test(v || ''); }

  // 按 id 原地补全（非空补丁合并）：
  // 分片的非空字段覆盖索引/兜底/手工 FILL 记录；分片空字段不得回写覆盖已有值；
  // 未命中的记录（含 MOE 补充）原样保留。
  function assembleS(keys){
    var existing = Array.isArray(window.S) ? window.S : [];
    var byId = new Map(existing.map(function(x){ return [x.id, x]; }));
    (keys || Object.keys(loadedChunks)).forEach(function(k){
      var chunk = loadedChunks[k];
      if (!chunk || !chunk.length) return;
      chunk.forEach(function(c){
        var old = byId.get(c.id);
        if (old) {
          for (var f in c) {
            if (!c.hasOwnProperty(f)) continue;
            if (f === 'e' && _brokenEn(c[f])) continue;
            if (_isEmpty(c[f])) continue;   // 分片空值不覆盖已填字段
            old[f] = c[f];
          }
          delete old._cssdSearchIndex;   // 字段补齐后重建检索索引
        } else { byId.set(c.id, c); existing.push(c); }
      });
    });
    existing.forEach(function(x){ if (_brokenEn(x.e)) { x.e = ''; x.eIdx = ''; } });
    window.S = existing;
    return existing;
  }

  function isScholarsViewActive(){
    var vw = document.getElementById('vw-scholars');
    return vw && vw.classList.contains('on');
  }

  // 防抖渲染：80ms 内多次调用只执行最后一次
  function scheduleRender(gen){
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(function(){
      renderTimer = null;
      if (gen !== currentGen) return;
      try {
        if (typeof renderSc === 'function' && isScholarsViewActive()) {
          renderSc();
        }
      } catch(e){}
    }, 80);
  }

  function keysFor(wantedDisc){
    if (!wantedDisc) return Object.keys(manifest.chunks);
    return discToKeys[wantedDisc] || [wantedDisc];
  }

  window.ensureScholarsData = function(opts){
    opts = opts || {};
    var wantedDisc = opts.disc || null;
    var gen = ++currentGen;

    return (manifest ? Promise.resolve(manifest) : loadJSON(MANIFEST_SRC).then(function(m){
      if (gen !== currentGen) return;
      manifest = m;
      discToKeys = buildDiscMap(m);
      return m;
    }))
    .then(function(){
      if (gen !== currentGen) return;
      if (!indexLoaded) {
        if (indexReady()) { indexLoaded = true; return; }
        return loadScript(INDEX_SRC, indexReady).then(function(){ indexLoaded = true; });
      }
    })
    .then(function(){
      if (gen !== currentGen) return;
      var keys = keysFor(wantedDisc);
      /* loading[k] 存的是在途 Promise。后发起的调用会等它，而不是当作“已处理”跳过；
         分片一到就合并，不看是哪一次调用发起的。旧写法下两次调用交错时，
         先发起的那批分片会被整批丢弃，学者的方向、部门等字段一直是空的。 */
      var promises = keys.filter(function(k){ return !loadedChunks[k]; }).map(function(k){
        if (loading[k]) return loading[k];
        var file = manifest.chunks[k] && manifest.chunks[k].file;
        /* 分片文件名固定而缓存很长：带上内容哈希，数据修订后浏览器才会取新文件 */
        if (file && manifest.chunks[k].hash) file += '?v=' + manifest.chunks[k].hash;
        if (!file) return Promise.resolve();
        var varName = 'CSSD_SCHOLAR_CHUNK_' + k.toUpperCase().replace(/-/g,'_');
        loading[k] = loadScript(file, function(){ return !!window[varName]; }).then(function(){
          loadedChunks[k] = window[varName] || [];
          delete loading[k];
          // 增量：分片到达即按 id 合并，并防抖触发渲染
          assembleS([k]);
          scheduleRender(currentGen);
        }).catch(function(e){
          delete loading[k];
          console.warn('[CSSD] chunk failed', k, e);
        });
        return loading[k];
      });

      return Promise.all(promises).then(function(){
        if (gen !== currentGen) return null;
        return keys;
      });
    })
    .then(function(keys){
      if (gen !== currentGen || !keys) return;
      assembleS(keys);
      scheduleRender(gen);
      // 分片详情到达后刷新首页 2026 课题面板计数/列表（若增强套件已暴露该钩子）
      if (typeof window._cssdRefreshNssfc === 'function') { try { window._cssdRefreshNssfc(); } catch(e){} }
      return window.S;
    })
    .catch(function(e){
      if (gen === currentGen) console.warn('[CSSD] ensureScholarsData error', e);
    });
  };

  // 按 id 取详情：记录已含详情字段则直接返回；否则补加载其学科分片后返回
  window.ensureScholarDetail = function(id){
    var rec = (window.S || []).find(function(x){ return String(x.id) === String(id); });
    var hasDetail = rec && (rec.r || (Array.isArray(rec.hats) && rec.hats.length) || rec.dept || rec.url || rec.dL);
    if (hasDetail) return Promise.resolve(rec);
    var disc = rec && rec.disc;
    return window.ensureScholarsData(disc ? {disc: disc} : {}).then(function(){
      return (window.S || []).find(function(x){ return String(x.id) === String(id); });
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

  // 空闲后在后台预载全部分片：首屏先以索引级数据渲染，分片到达后按非空补丁合并，
  // 并经 nssfc 刷新钩子 / 增量回调更新首页面板与学者视图。
  function idle(){
    try {
      Promise.resolve(ensureScholarsData({})).then(
        function () {
          /* 全量分片落定：给上层（首页推荐卡重绘等）一个确定性的收尾信号，
             避免各自再调 ensureScholarsData 打断在途分片 */
          try { window.dispatchEvent(new Event('cssd:chunks-settled')); } catch(e){}
        },
        function () { try { window.dispatchEvent(new Event('cssd:chunks-settled')); } catch(e){} }
      );
    } catch(e){}
  }
  if (window.requestIdleCallback) requestIdleCallback(idle, {timeout: 4000});
  else setTimeout(idle, 3000);
})();
