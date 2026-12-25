# 阶段三实施与验收报告（HTML 预算 · 推荐卡 · DOM 评估 · 渲染门禁 · 旧包监控）

日期：2026-12-25
范围：用户拍板的五项，逐项交付真实改动（非方案稿）
对照基线：`main@88f1ae2`（2026-12-25 机器人自动更新后）

---

## 0. 数字速览

| 指标 | main@HEAD（本轮开始） | 拆包落盘 | 本轮结束（提交内容） | 硬指标 | 结论 |
|---|---|---|---|---|---|
| `index.html` raw | 1,173,019 B | 206,827 B | **183,901 B** | ≤ 204,800 B（200KB） | ✅ −84.3% |
| `index.html` gzip -9 | 272,739 B | 47,055 B | **41,667 B** | ≤ 200KB | ✅ −84.7% |
| 非关键内联 `<style>` | 73 块 / 553KB | 0 块（仅存 `#cssd-critical` 36.5KB） | 0 块 | 0 | ✅ |
| 内联 `<script>`（非 JSON-LD） | 47 块 | 0 块 | 0 块 | 0 | ✅ |
| 首页 DOM 元素节点 | 14,340 | 14,318 | 14,318 | 本轮只评估 | — |
| 推荐卡副标题显示职称 | 8/8 命中 | — | **0/8** | 0 | ✅ |
| 旧单体 `sports-scholars-data.*.js` 运行时引用 | 0 | 0 | **0**（已加门禁） | 0 | ✅ |
| 控制台报错 / 4xx（本地四视口七路由） | 0 / 0 | 0 / 0 | **0 / 0** | 0 | ✅ |

复跑口径：

```bash
python3 -m http.server 8831 &
wc -c index.html && gzip -9 -c index.html | wc -c
node scripts/build-perf-split.mjs --check      # 预算 + 内联清零 + 资产哈希
node scripts/preflight.mjs --base http://localhost:8831/index.html
```

---

## 1. HTML 压到 200KB 以内

### 1.1 两步，各自可归因

| 步骤 | 手段 | raw 变化 | gzip 变化 |
|---|---|---|---|
| ① 拆包（外置 CSS/JS） | 73 个 `<style>` → 19 个内容哈希 CSS 段（关键样式仍内联，仅首屏规则副本 36,472B）；47 个 `<script>` → 38 个独立文件 + `<link rel=preload>` | 1,173,019 → 206,827（−966,192） | 272,739 → 47,055（−225,684） |
| ② 结构无损压缩 | 删「独占整行」的 HTML 注释（114 → 2 条行内保留）；删行首缩进，保留换行 | 206,827 → 183,901（−22,926） | 47,055 → 41,667（−5,388） |

拆包产物：`assets/css/` 19 个文件 615,564 B；`assets/js/` 38 个文件 455,856 B。文件名带内容 sha256 前 8 位，EdgeOne 上可长期 immutable 缓存。

### 1.2 「无损」的证明方式（不靠肉眼）

1. **文档结构逐项比对**：把压缩前文件与提交文件按 `html.parser` 事件流（开始标签+属性排序 / 结束标签 / 非空白文本）展开，共 4,838 个事件；唯一差异是新增的 1 个 `<script src="home-rec-cards.js">`（导致 2 个事件位移）。标签、属性、文本三者零差异。
2. **为什么不删换行**：行首缩进删掉后仍保留 `\n`，渲染时折叠出的空格与原来一致，行内元素间距、中文折行位置不变；`<script>/<style>/<textarea>/<pre>` 四类块整段跳过，逐字节保留。
3. **为什么只删独占整行的注释**：行内注释删掉会把两侧文本粘成一个词（`A<!--x-->B` → `AB`），所以行内注释一律保留（当前剩 2 条）。
4. **渲染验收**：`scripts/preflight_render.py` 在 320/375/768/1280 四视口 × 七路由全绿，`pageerror 0 / 4xx 0 / 无横向溢出 / 详情弹窗可见 / 六项 KPI 就位`。

### 1.3 压缩已固化为构建步骤

`scripts/build-perf-split.mjs` 新增：

- `--minify`：独立压缩入口（先检测文件是否已拆包，避免对未拆包文件误跑）；
- `--build` 收尾自动执行压缩，保证「下次重新拆包」不会退回 206KB；
- `--check` 增加 **HTML 预算硬断言**（raw > 204,800 B 直接 exit 1），并同时打印 raw/gzip 两个数。

---

## 2. 推荐卡：副标题回落显示职称

### 2.1 根因（三处叠加，缺一不可）

1. 首页启动时 `window.S` 是**索引级**记录（`assets/js/scholar.*.js`）：只有 `disc` 代码（`sci`/`psych`…），
   `dL`（学科中文名）、`dept`、`hats`、`r` 全是空串/空数组。
2. `portal.*.js` 的 `person()` 写的是 `s.dL || s.title || '体育学'` —— 学科缺失就**回落到职称**，
   于是 8 张人物卡副标题全部显示「教授 / 研究员」。
3. 分片（`scholars-chunk-loader.js`）在空闲时补数据，但**只重绘了学者库视图**（`renderSc`），
   没有任何代码重绘 `#sp-people`（首屏下方「学者发现」面板，用户实际看到的就是这 8 张）与 `#featg`，
   卡片就永远停在半张卡状态。

另外发现一个隐藏问题：`initHome()` 选「学者发现」8 卡时按 `hats.length + hon.length` 排序，
而 `hats` 要等分片到达才有内容 —— 谁先到谁就入选，**移动端与桌面端的 8 卡会选出不同的人**。

### 2.2 改动（4 个文件，均无结构变化）

| 文件 | 改动 |
|---|---|
| `portal.*.js` | `person()` 副标题改为 `dL → disc 中文映射 → '体育学'`，**移除 `|| s.title` 回落**；抽出 `DISC_CN` 映射与 `personSub()` |
| `home-rec-cards.js`（新增） | 空闲时**只预取这 8 位推荐学者所在学科的分片**（按 disc 去重，上限 8 个），到位后重绘人物卡；监听加载器新增的落定事件后再重绘一次 8 卡 |
| `scholars-chunk-loader.js` | 空闲全量预取结束后派发 `cssd:chunks-settled`，给上层一个确定性收尾信号（上层**不再自己调** `ensureScholarsData({})`，否则会打断在途分片请求） |
| `scholars-core.js` | `initHome()` 的 8 卡选人排序改为 `hasHat → id`（索引自带字段），与分片到达顺序解耦。注：`#featg` 位于 `.cssd-newhome`（`display:none` 的旧首页块，用户不可见），此项只为「重绘可复现、回归比对无噪声」，不改变任何可见内容 |

### 2.3 实测

| 检查 | 1280×900 | 375×812 |
|---|---|---|
| `#sp-people` 副标题（8 张） | 运动人体科学 / 运动心理学 / 运动训练学 / 运动人体科学 / 运动心理学 / 体育人文社会学 / 体育人文社会学 / 运动心理学 | 完全相同 |
| `#featg` 8 卡姓名（藏在 `.cssd-newhome`，不可见） | 刘宇、周成林、洪平、任弘、季浏、刘微娜、王健、王斌 | 完全相同 |
| 卡片字段完整度 | 院系 + 学科 + 称号标签（3–8 个）齐全 | 相同 |
| `data-rec-cards` 状态 | `full`（两遍重绘均完成） | `full` |
| console error / 4xx | 0 / 0 | 0 / 0 |

---

## 3. DOM 瘦身：本轮只出评估

见 `docs/reports/dom-budget-assessment.md`（另存采集基线 `docs/reports/dom-profile.json`）。

- 未改结构：节点数 14,340 → 14,318 的差值（−22）可逐项归因到「内联 style/script 换成外链标签」。
- 关键结论：**84.4% 的节点在 30 个非激活视图里**；`#hmtList` 4,087 + `#ovList` 3,278 + `#at-tools-body` 2,491 = 68.8%。
- 下一轮 P0（滚动加载 + 按需渲染）预计可降到约 6,000 节点，验收口径已写进文档第 5 节。

---

## 4. CI 渲染门禁（已写好并本地等价验证；启用受令牌权限限制）

门禁定义：`docs/ci/render-gate.yml`（完整可用的 GitHub Actions workflow）。

- **触发**：`pull_request`、`push: branches: [main]`、`workflow_dispatch`；**不接 schedule**（每日机器人推 main 已由 push 事件覆盖）。
- **Chromium 缓存**：`actions/cache@v4` 缓存 `~/.cache/ms-playwright`，key = `pw-chromium-{OS}-{Playwright 版本}`；命中时跳过浏览器下载，仅跑 `install-deps`。
- **串联既有脚本**（不另写判据）：`node scripts/preflight.mjs --base http://127.0.0.1:8811/index.html`，即
  「引用完整性 → 内容哈希 → HTML ≤200KB 预算 → 旧单体零引用 → 四视口七路由渲染验收」。
- 失败时上传 `http.log`；`scripts/preflight_render.py` 已支持「系统 Chromium 不存在时回落 Playwright 自带内核」（CI 必需）。

**为什么没能直接提交到 `.github/workflows/`**：本机推送用的 PAT 没有 `workflow` scope，
`git push` 被 GitHub 明确拒绝：

```
! [remote rejected] main -> main (refusing to allow a Personal Access Token to create or
  update workflow `.github/workflows/render-gate.yml` without `workflow` scope)
```

因此文件落在 `docs/ci/render-gate.yml`（已入版本库），启用只需一步（网页端粘一段，或换带 `workflow` scope 的令牌执行 `git mv`），
步骤写在 `docs/ci-patch.md` 与文件头注释里。**诚实标注：CI 的真实运行状态本轮未核验**，本地做的是同一条命令的等价串联（结果见第 0 节）。

## 5. 旧单体数据包：零引用 + 计数监控

- `scripts/check-legacy-refs.mjs`：扫描仓库内 125 个 `html/js/mjs/cjs`，只认「真会把文件拉起来」的写法
  （`<script src>`、preload、字符串字面量 URL），注释与正则源码里的同名字样不算引用。
- 已串进 `scripts/preflight.mjs` 与 CI，**出现引用即 exit 1**。
- 计数写入 `data/stats.json` → `legacy_monolith`：`{ file, bytes: 7,836,265, runtime_references: 0, checked_at }`。
- 当前实测：**0 处引用**，文件保留作回滚备份（策略写入 stats.json，避免下一个人误删/误用）。

---

## 6. 回滚方式（分级，按影响面从小到大）

| 场景 | 操作 | 影响 |
|---|---|---|
| 只是 HTML 被压坏/想回到拆包后状态 | `git show <本提交>^:index.html > index.html` 后用 `index.presplit` 不可得时直接 `git revert --no-commit <本提交>` | 回到 1.17MB 版本 |
| 只想撤推荐卡改动 | `git revert <本提交> -- portal.*.js home-rec-cards.js scholars-core.js scholars-chunk-loader.js`（旧 `portal.b6107a20.js` 仍保留在仓库，可直接改回引用） | 卡片可能回到显示职称的旧表现，其余不受影响 |
| 撤 CI 门禁 | 删除 `.github/workflows/render-gate.yml` | 失去合并前渲染回归 |
| 整轮回滚 | `git revert <本提交>`（一次提交，包含全部改动） | 站点退回 88f1ae2 状态 |
| 紧急：线上白屏且与数据包有关 | 用 `sports-scholars-data.b315b05d.js` 作回滚备份（改 `<script src>` 引回 + 删除 `scholars-core.js` 相关标签），并立刻在 README 记录 | 回到 7.8MB 单体方案，首屏会显著变慢 |

已保留过渡兼容：改内容后的 `portal.d97e753e.js` 与旧 `portal.b6107a20.js` **同时存在**，
避免极少数仍持有旧 HTML 缓存的用户在窗口期内拿到 404；下一轮可安全删除旧文件。

---

## 7. 未达标与已知约束

1. **DOM 节点数没降**（14,318）：本轮约定「只评估不动结构」，非失败项，但需下一轮执行（见第 3 节）。
2. **CI 未真正上线**：PAT 无 `workflow` scope，推送被 GitHub 拒绝（第 4 节有原始报错）。workflow 全文已入库于 `docs/ci/render-gate.yml`，启用只需一步；在此之前以本地 `preflight` 兜底。
3. **关键 CSS 仍内联 36.5KB**：拆包已把它压到「首屏命中规则 + 全局基线」的最小集合，进一步压缩需要按组件拆分 HTML（结构性改动），不在本轮范围。
4. **`#featg`（隐藏旧首页块）的选人顺序变了**：由「称号条数降序」改为「有称号优先 + id 顺序」。该块 `display:none`，用户不可见，改动只为重绘结果可复现；可见的 `#sp-people` 抽样口径未变。

---

## 8. 线上核验（push 后 10 分钟内，2026-12-25 08:3x）

部署：`main` → `e558879`，EdgeOne 主站 https://tiyuxueren.com 已切换（无查询串取数，避免命中旧缓存）。

### 8.1 HTML 与资源

| 项目 | 实测 |
|---|---|
| `GET https://tiyuxueren.com/` 原始 HTML | **183,901 B**（与本地提交逐字节一致） |
| 同一请求传输体积（gzip/brotli） | **41,790 B**，`time_total 1.24s`（含 TLS） |
| 页面内联 `<style>` 块 | 1 个（`#cssd-critical`），其余 18 个 `assets/css/seg-*.css` 外链 |
| `home-rec-cards.js` 引用 | 1 处，线上 `200 5,262B application/javascript` |
| 抽验 200 清单 | `scholar/3.html 5,714B`、`scholar/15.html 5,821B`、`thinktanks.html 2,049B`、`portal.d97e753e.js 42,774B`、`scholars-core.js 2,349,758B`、`assets/css/seg-core-02.*.css 203,853B`、`assets/js/inline-07.*.js 42,901B`、`mountains-800.*.webp 32,190B`（`image/webp`）、`manifest.json 924B` |
| 旧 `portal.b6107a20.js` | `200`（过渡期保留，防缓存内旧 HTML 拿不到文件） |

### 8.2 浏览器实测（Playwright，桌面 1280×900 / 移动 375×812，等 12–15s 让分片落定）

| 检查 | 1280×900 | 375×812 |
|---|---|---|
| `console.error` / `pageerror` | **0** | **0** |
| 4xx / 5xx 响应 | **0** | **0** |
| `#sp-people` 卡片数 | 8 | 8 |
| 8 张卡副标题 | 运动人体科学 / 运动心理学 / 运动训练学 / 运动人体科学 / 运动心理学 / 体育人文社会学 / 体育人文社会学 / 运动心理学 | **完全相同** |
| `data-rec-cards` 状态 | `full` | `full` |
| 破图（`naturalWidth===0`） | 0 | 0 |
| 横向溢出（scrollWidth vs clientWidth） | 1280 / 1280 | 375 / 375 |
| 字体状态 | `loaded` | `loaded` |
| 元素节点数 | 14,327–14,398 | 同量级 |

结论：硬指标全部达成——HTML raw 183,901 B / gzip 41,667 B 均 ≤200KB；线上无新增 404、无控制台报错；
移动端与桌面首屏、推荐卡、SEO 静态页、图片资源抽验通过。

### 8.3 本轮线上快照（供下一轮比对）

- 首页 HTML：183,901 B raw / 41,790 B 传输
- DOM：约 14,330 节点（其中 12,152 在 29 个非激活视图，386 在 `display:none` 的旧首页块 `.cssd-newhome`）
- 推荐卡：`#sp-people` 8 张，副标题为学科
