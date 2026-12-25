/* 首页推荐卡数据补齐（本轮新增）
 * 背景：首屏先用索引级数据（CSSD_SCHOLAR_INDEX：只有 disc 代码、无 dL/研究方向/称号）渲染
 *       #featg（「学者发现」8 卡）与 #sp-people（sportsPortal 人物卡）。分片异步到达后，
 *       原先没有任何代码重绘这两处，卡片就停在"半张卡"的状态（副标题只能回落显示职称）。
 * 做法：空闲时只预取这 8 位推荐学者所在学科的分片（按需、不全量），到位后重绘两处卡片。
 * 约束：不改 DOM 结构、不新增标签层级；重绘复用引擎既有渲染函数（initHome / spPeople）。
 */
(function () {
  var TARGET = 8;
  var MAX_PER_INST = 2;
  var MAX_DISC = 8;
  var started = false;
  var settled = false;
  var rerendered = 0;
  var idleReached = false;
  var fullRendered = false;

  function S() {
    return Array.isArray(window.S) ? window.S : [];
  }

  /* 与 portal.spPeople 的抽样口径保持一致：同校最多 2 人，共 8 人 */
  function recSample() {
    var pool = S().filter(function (s) {
      return s && s.n && s.institution;
    });
    var out = [];
    var per = {};
    for (var i = 0; i < pool.length && out.length < TARGET; i++) {
      var s = pool[i];
      var key = String(s.institution || s.s || '');
      var n = per[key] || 0;
      if (n >= MAX_PER_INST) continue;
      per[key] = n + 1;
      out.push(s);
    }
    return out;
  }

  function needDetail(s) {
    return !String(s.dL || '').trim();
  }

  /* full=false：只重绘人物卡（推荐学者分片到位，副标题立刻改对）
     full=true ：再重绘「学者发现」8 卡 —— 必须等全部分片到位才做，
                 否则半量称号数据会让选出的 8 人在移动端/桌面端不一致 */
  function rerender(full) {
    var tab = document.querySelector('.sp-tabs button.active');
    var kind = (tab && tab.dataset && tab.dataset.kind) || 'all';
    try {
      if (typeof window.spPeople === 'function') window.spPeople(kind);
    } catch (e) {
      /* 渲染失败不阻断另一处 */
    }
    if (full) {
      try {
        if (typeof window.initHome === 'function') window.initHome();
      } catch (e) {
        /* 同上 */
      }
    }
    if (full) fullRendered = true;
    rerendered += 1;
    document.documentElement.setAttribute('data-rec-cards', full ? 'full' : 'subtitle');
  }

  function run() {
    if (settled) return;
    var rec = recSample();
    if (!rec.length) return;
    var missing = rec.filter(needDetail);
    if (!missing.length) {
      /* 数据已就绪（例如用户在空闲回调之前就进了学者库），无需补数据，但若尚未重绘则补一次 */
      if (!rerendered) rerender(false);
      settled = true;
      return;
    }
    if (typeof window.ensureScholarsData !== 'function') return;
    if (started) return;
    started = true;

    var discs = [];
    var seen = {};
    missing.forEach(function (s) {
      var d = String(s.disc || '');
      if (!d || seen[d] || discs.length >= MAX_DISC) return;
      seen[d] = 1;
      discs.push(d);
    });

    var tasks = discs.map(function (d) {
      try {
        return Promise.resolve(window.ensureScholarsData({ disc: d }));
      } catch (e) {
        return Promise.resolve(null);
      }
    });
    if (!tasks.length) {
      try {
        tasks = [Promise.resolve(window.ensureScholarsData({}))];
      } catch (e) {
        tasks = [];
      }
    }

    Promise.all(
      tasks.map(function (p) {
        return p && typeof p.then === 'function'
          ? p.then(
              function (v) {
                return v;
              },
              function () {
                return null;
              }
            )
          : Promise.resolve(p);
      })
    ).then(function () {
      started = false;
      settled = true;
      /* 第一遍：推荐学者分片到位，先立刻把副标题改对（不动「学者发现」8 卡） */
      rerender(false);
      /* 第二遍：其余分片由加载器在空闲时补齐；它补齐后会派发 cssd:chunks-settled，
         那时再重绘一次 8 卡，保证选人与标签在移动端/桌面端收敛到同一结果
         （注意：这里不自己调 ensureScholarsData({})，否则会打断加载器在途的分片请求） */
      setTimeout(function () {
        if (!fullRendered) rerender(true);
      }, 15000);
    });
  }

  function idle() {
    idleReached = true;
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 900);
    }
  }

  /* 增强套件合入数据后会派发 cssd:data-updated；那时若推荐卡仍未补齐，择机重试一次 */
  window.addEventListener(
    'cssd:data-updated',
    function () {
      if (!idleReached || (settled && rerendered)) return;
      setTimeout(run, 200);
    },
    { passive: true }
  );

  window.addEventListener(
    'cssd:chunks-settled',
    function () {
      if (fullRendered) return;
      rerender(true);
    },
    { passive: true }
  );

  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
})();
