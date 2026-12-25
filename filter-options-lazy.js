/* filter-options-lazy.js
 * 筛选下拉选项惰性注入注册表（P2 性能优化）。
 *
 * 背景：35 个 select/datalist 的 782 个 option 在初始 DOM 里静态/开机即注入，
 * 用户不展开下拉时它们参与解析、样式计算与无障碍树构建。本模块把选项数据改为
 * 「首次 focus / pointerdown / keydown / click（同步注入）」时再写入 DOM；
 * 注入发生在原生下拉弹层打开之前，键盘首字母跳转不退化。
 *
 * 暴露：
 *   window.__cssdLazyOpts.register(id, builder)  元素已存在，注册一次性 builder
 *   window.__cssdLazyOpts.watch(id, builder)  元素稍后才由其他脚本创建，轮询等待
 *   window.__cssdLazyOpts.ensure(id)          按 id 立即触发 builder（供深链回填前调用）
 *   window.__cssdLazyOpts.ensureAll()
 *
 * builder 内部负责把 <option> 写入对应 select/datalist；只执行一次。
 */
(function () {
  var registry = {};   // id -> { builder, ready: false }
  var attached = new WeakSet();

  function el(id) { return document.getElementById(id); }

  function ensure(id) {
    var r = registry[id];
    if (!r || r.ready) return;
    r.ready = true;
    try { r.builder(); } catch (e) { console.error('[lazy-opts]', id, e); }
  }

  function attach(node, id) {
    if (!node || attached.has(node)) return;
    attached.add(node);
    var onFirst = function () { ensure(id); };
    var events = ['focus', 'pointerdown', 'keydown', 'click'];
    events.forEach(function (ev) { node.addEventListener(ev, onFirst, true); });
  }

  function register(id, builder, triggerId) {
    registry[id] = { builder: builder, ready: false };
    attach(el(triggerId || id), id);
  }

  function watch(id, builder, triggerId) {
    register(id, builder, triggerId);
    if (el(id)) return;
    var tries = 0;
    var t = setInterval(function () {
      var node = el(triggerId || id);
      if (node) { attach(node, id); clearInterval(t); }
      else if (++tries > 300) clearInterval(t); // 30s 兜底
    }, 100);
  }

  function ensureAll() { Object.keys(registry).forEach(ensure); }

  window.__cssdLazyOpts = {
    register: register,
    watch: watch,
    ensure: ensure,
    ensureAll: ensureAll
  };

  /* ── 静态选项数据（原本内联在 index.html 里的 option）──────────────────── */

  function fillStatic(id, items) {
    var node = el(id);
    if (!node) return;
    var html = items.map(function (it) {
      var v = String(it[0] == null ? '' : it[0]);
      var t = String(it[1] == null ? '' : it[1]);
      return '<option value="' + v + '">' + t + '</option>';
    }).join('');
    node.innerHTML = html;
  }

  var STATIC = {
    'fcat': [
      ['', '全部类型'],
      ['sports', '体育类院校'],
      ['normal', '师范类院校'],
      ['comprehensive', '综合类院校'],
      ['medical', '医学院/附属医院'],
      ['gov', '国家研究机构'],
      ['985', '985院校'],
      ['211', '211院校'],
      ['cnki', 'CNKI论文收录']
    ],
    'fgen': [
      ['', '全部'],
      ['male', '男'],
      ['female', '女']
    ],
    'fsort': [
      ['', '默认排序'],
      ['name', '姓名 A-Z'],
      ['inst', '机构(多→少)'],
      ['disc', '学科分类'],
      ['hat', '帽子优先']
    ],
    'youthSort': [
      ['level', '按人才级别'],
      ['disc', '按学科方向'],
      ['inst', '按所在机构'],
      ['female', '女性学者优先']
    ],
    'claim-type': [
      ['', '请选择…'],
      ['claim', '🙋 本人认领档案（我是该学者本人）'],
      ['correct', '✏️ 信息纠错（数据有误，需更正）'],
      ['delete', '🗑️ 申请删除（要求从数据库移除本人信息）'],
      ['add', '➕ 补充信息（补充缺失的研究方向/成果等）'],
      ['other', '💬 其他反馈']
    ],
    'projYearSelect': [
      ['all', '全部年份']
    ].concat(Array.from({ length: 30 }, function (_, i) {
      var y = 2026 - i; return [String(y), String(y)];
    })),
    'projProvSelect': [
      ['all', '全部省份']
    ].concat(['安徽', '北京', '福建', '甘肃', '广东', '广西', '贵州', '海南',
      '河北', '河南', '黑龙江', '湖北', '湖南', '吉林', '江苏', '江西', '辽宁',
      '内蒙古', '宁夏', '青海', '山东', '山西', '陕西', '上海', '四川', '天津',
      '西藏', '新疆', '云南', '浙江', '重庆'].map(function (p) { return [p, p]; }))
  };

  function boot() {
    Object.keys(STATIC).forEach(function (id) {
      register(id, function () { fillStatic(id, STATIC[id]); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
