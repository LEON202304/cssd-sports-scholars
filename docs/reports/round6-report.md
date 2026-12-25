# 第六轮实施报告：五路并行、单写者串行推送（收口）

- 日期：2026-12-25（北京时间）
- 分支纪律：main 只由整合方单写者推送；四路 agent 各交独立分支、未 push、未碰他人 worktree；每笔推送前 `fetch` 确认 `origin/main` 未被他人推进，推送后 10 分钟内线上核验
- 本轮结果：**三笔文档/性能提交上 main 并上线，一路判定不并入并留存分支；首屏真实性能首次被量化，并把下一轮的三个可修点定位到具体行号**

## 1. 提交清单（可直接单笔回滚）

| # | 提交 | 摘要 | 规模 | 可单独回滚 |
|---|---|---|---:|---|
| P1 | `c774be2` | `perf(kpi)`：KPI 数值+单位合并为单节点（`<b>+<small>` → `<span class="sp-metric" data-label>`）；拆开 `#featg` 混合选择器；刷新 `split-manifest.json` | 7 文件 +52/−52（4 个哈希改名） | `git revert c774be2` |
| P2 | `03397bb` | `perf(filters)`：`#fprov` 等 782 个 `<option>` 改为首次交互注入（新增 `filter-options-lazy.js`，`<noscript>` 兜底面板） | 8 文件 | `git revert 03397bb` |
| P5 | `99f3e26` | `docs(seo)`：第六轮内容与 SEO 四项审计报告（`docs/reports/round6-seo.md`，191 行，纯文档） | 1 文件 +191 | `git revert 99f3e26` |
| P4 | 见 §4 | `docs(report)`：第六轮性能实测报告（`docs/reports/round6-perf.md`）+ 本报告 | 2 文件 | `git revert <本提交>` |
| P3 | `590358d`（分支 `perf6/p3`） | `.vw` 壳子收敛试点（psychlab 单视图） | 2 文件 | **未并入主线**，分支留存备查；理由与影响见 §3 |

推送记录：`03397bb → 99f3e26` 两次推送，均先 `fetch` 核对远端未被推进；EdgeOne 生效时间约 80 s；推送后本地与线上 `index.html` 字节一致。

## 2. 六轮指标对照

| 轮次 | 代表提交 | index.html raw | index.html gzip | 首页 DOM | 三墙节点合计 | 该轮主要动作 |
|---|---|---:|---:|---:|---:|---|
| 第二轮结束 | 阶段二 `dd0f8fa` | 1,173,019 | — | 14,340 | 9,856 | 引擎拆包、HTML 外置资源 |
| 第三轮结束 | `eee10a2` | 183,901 | 42,174 | 14,318 | 9,856 | HTML 1.17 MB→184 KB、20+20 SEO 静态页、渲染门禁 |
| 第四轮结束 | `9e809fb` | 170,007 | 39,770 | 9,893 | 5,767 | `initHome()` 写入目标迁移、`#hmtList` 惰性挂载 |
| 第五轮结束 | `12698d8` | 170,007 | 39,768 | 4,123 | 0 | 死样式清理、`#ovList`/`#at-tools-body` 惰性挂载 |
| **第六轮结束** | **`99f3e26`** | **171,764** | **39,408** | **3,339** | **0** | KPI 节点合并、`<option>` 惰性注入、SEO 四项审计、首屏性能实测 |

读法：
- raw 比第五轮 **+1,757 B**，来自 P2 的 `<noscript>` 兜底面板（禁用 JS 时 6 个 select 仍可选），属刻意付出的代价，gzip 侧仅 +~0（39,768→39,408 区间内持平）。
- DOM 4,123 → **3,339（−784）**：P1 贡献 −12（6 格 × `<b>`+`<small>`），P2 贡献 −772（782 个 option → 9 个占位项 + 少量注入）。
- 三墙节点保持 0，本轮未回退第五轮成果。

## 3. 各路实测摘要

### P1 · KPI 合并与选择器拆分（`c774be2`）

- 顺手纠正任务提示的路径错误：真正的 KPI 六格模板在 `portal.*.js:343`（`#kpis` 在首页已不存在），hero-metrics 的 `metricCard()` 是惰性死代码；按实测成对改模板 + CSS。
- 验收：preflight 5/5 PASS；四视口（320/375/768/1280）× 七路由 **28 张像素差 0.0000%**（阈值 0.05%）；KPI 六格数值文本、单位文本、数值/包装/按钮矩形、字号/字重/行高/字距/颜色/居中四视口 **0 处偏差**；DOM 4,123→4,111。
- 遗留说明：单位由 `::after` 伪元素渲染，无可测独立盒（单位矩形为"包装−数值"推导）；`portal.polish.css` 为固定名、不参与哈希；`split-manifest.json` 按磁盘实际名称/尺寸手工对齐（未跑 `--build`，避免全站重拆）。

### P2 · 下拉选项惰性注入（`03397bb`）

- 新增 `filter-options-lazy.js`（`register/watch/ensure/ensureAll`），在 `focus/pointerdown/keydown/click` 捕获阶段同步注入，程序化赋值路径补 `ensure()`；`<noscript>` 面板承载静态清单。
- 实测（load+3.5 s）：元素节点 4,123→**3,351**（−772）、body 全节点 8,065→6,493（−1,572）、初始 option 782→**9**（注入后逐 id 与基线一致）。
- 等价性：`prov=湖北` 542 学者/15 机构、`fcat=sports` 4,205/498、`projYear=2026` 230 项，与基线一致；清除筛选回到 6,273。
- 键盘五路径（Tab 进入、方向键、首字母跳转、Enter、Esc）Playwright 真按键全通过；禁 JS 后 6 个 `-ns` select 可用。
- 如实列示的缺口：① 元素节点 −772 未达 ≥800 目标（受 9 个占位项 + 1 个脚本标签限制，全节点口径 −1,572、文本节点 −800）；② `<noscript>` 未覆盖 `youthSort`、`claim-type`，`#fprov-ns` 静态清单 31 省而运行时 34 省；③ 2 张 scholars 截图仍超 0.10% 像素阈值（0.2304%/0.2473%，放大核对为筛选行文字抗锯齿边缘差，非布局回归）。

### P3 · `.vw` 壳子收敛试点（`590358d`，**判定不并入**）

- 试点范围：psychlab 单视图。壳子 18 节点→0，首页 DOM 4,123→4,105（−18），`go()` 耗时在噪声内未变差，视图等价性通过。
- **不并入的量化理由**：index.html −850 B 的同时 `scholars-core.js` +1,203 B，**单视图净传输 +264 B（gzip）/ +115 B（brotli）**——用传输体积换 18 个节点。
- 影响面评估：仅值得推广到 dlab 六兄弟（预估 DOM −108、raw −5.1 KB、gzip ≈ −76 B），**不可推广全站**；收益量级远小于 C1/C2/C3 三个候选（见 `round6-perf.md` §6）。
- 处置：分支 `perf6/p3` 留存备查，未合入、未推送；本轮不引入任何 `.vw` 结构改动。
- 该判定同时给出一个方向性结论：**DOM 节点数已经不再是首屏性能的有效杠杆**，第七轮不应再以节点数为目标。

### P4 · 首屏真实性能实测（本报告 + `round6-perf.md`）

三阶段（阶段二 / 第三轮末 / 本轮末）× 移动+桌面 × 各 3 次取中位，关键差异二次复核。核心读数：

| 指标（桌面） | 第三轮末 | 本轮末 | 指标（移动模拟） | 第三轮末 | 本轮末 |
|---|---:|---:|---|---:|---:|
| TBT | 919 ms | **73.5 ms** | TBT | 8,790–9,129 ms | **651–674 ms** |
| JS bootup | 3,121 ms | **692 ms** | JS bootup | 11,872–12,014 ms | 2,755–2,822 ms |
| 主线程工作 | 5,398 ms | **2,242 ms** | 主线程工作 | 18,008–18,182 ms | 7,596–7,920 ms |
| FCP | 1.14 s | 1.76 s | FCP | 5.22–5.44 s | 6.42 s |
| LCP | 6.40 s | 6.93 s | LCP | 34.59–34.62 s | 36.25–36.35 s |
| CLS | 0.565 | 0.570 | CLS | 0.0047 | 0.183–0.278 |

三个新定位（全部带行号，详见 `round6-perf.md`）：

1. **LCP 图预加载错配**：`index.html:833` 无条件 `preload` 1600 宽大图（101,642 B，`fetchpriority=high`），窄屏实际用的是 `portal.ed3a794b.css:251` 的 `mountains-800`（32,190 B）；LCP 图又以 CSS 背景形式存在，须等 314.9 KB 阻塞样式解析后才被发现，节流实测 LCP 落在 **29,272 ms**。
2. **CLS 主因是 KPI 块未预留高度**：`#sp-metrics` 注入造成 0.591 位移（节流下 29,991 ms 处 0.1482），`#wechat-follow` 0.152、`#bootSplash` 0.087。
3. **资源侧**：阻塞 CSS 24 个 **314.9 KB**（`portal.polish.css` 164.9 / `portal.premium` 71.7 / `portal.ed3a794b` 60.2，合计 94%），未用规则 488 KiB；同步脚本 47 个 **3,649.5 KB**，load+6 s 内执行 90 个文件 12,653 KB、其中 56% 被实际执行；未用 JS 266 KiB；**全站 0 条 `@font-face`**，字体阻塞不适用。

口径更正：此前"阻塞 CSS 909 KB"为全部样式引用合并计数，本报告起统一采用实测 **314.9 KB**。

### P5 · 内容与 SEO 四项审计（`99f3e26`，纯文档）

| # | 审计项 | 判定 | 要点 |
|---|---|---|---|
| 1 | sitemap `lastmod` 随内容自动刷新 | **部分修复 / 未达标** | 42 条 URL 本地线上全 200 且字节一致；但核心 2 条硬编码（`scripts/seo-pages-generator.mjs:422-423`：`/` 停 2026-10-05、`/thinktanks.html` 停 2026-10-27），40 条学者/机构用生成日批量盖戳（`:36,425-426`），每日 bot `update-papers.yml` 不调用生成器 |
| 2 | head 只剩一套 meta、数字与运行时一致 | **已修** | title/description/og:*/canonical 各 1 份；运行时 6,273 / 595 / 3,164 与 meta 一致；旧口径 5,800+/560、6,176/571 全文无残留 |
| 3 | manifest.json 与两处 ld+json 数字 | **已修** | `manifest.json:4`、`index.html:40-68` 两节点均为 6,273 / 595 / 3,164 |
| 4 | 域名与 head 冲突项 | **部分修复 / 待用户侧确认** | canonical 与 og:url 唯一同源，但均为 `www.tiyuxueren.com`，而 `README.md:5` 标 apex；apex 与 www 均 200、互无 301 |

今日独立复核（整合方，2026-12-25）：`sitemap.xml` 为索引结构，3 个子表 = `sitemap-core.xml` 2 条（lastmod 2026-10-05 / 2026-10-27，截至今日分别陈旧 81 天 / 59 天）、`sitemap-scholars.xml` 20 条、`sitemap-institutions.xml` 20 条（均批量盖 2026-12-25）；`https://tiyuxueren.com/index.html` 的 `canonical` 与 `og:url` 均为 `https://www.tiyuxueren.com/`、`name="description"` 计数 1；`www` 与 `apex` 均返回 200、无跳转——与 P5 结论一致。

新发现 N1–N6（均未动手，避免与性能轮次混主题）：主域口径不一致（N1）、lastmod 无时间源（N2）、manifest 文案与 title 不一致（N3）、`redesign-home.html` 缺 noindex 且 `nse2026/nssf2026` 归属未定（N4）、无 CI 数字一致性门禁（N5）、预览页散落根目录（N6）。

## 4. 本轮遗留项

1. **CI 门禁仍未启用**：`docs/ci/render-gate.yml` 已在库内，但 PAT 缺 `workflow` scope，需用户在 GitHub 网页端新建 `.github/workflows/render-gate.yml`（内容取 `docs/ci/render-gate.yml`）。未启用期间一律以本地 `node scripts/preflight.mjs --base <URL>` 五项兜底。
2. **主域口径待决策**（apex vs www）：仓库侧无法定论，需用户或 EdgeOne 控制台确认后统一 `SITE` 常量 + 一条 301。
3. **`split-manifest.json` 为手工对齐**：后续若真跑 `--build` 全站拆包，需复核数字。
4. **P2 三处小缺口**：`<noscript>` 未覆盖 `youthSort`/`claim-type`；`#fprov-ns` 31 省 vs 34 省；2 张 scholars 截图 0.23% 像素差（判定为非回归）。
5. **P4 局限**：本地 localhost 无 CDN/边缘缓存，绝对值不代表线上；三阶段结论仅用于同环境相对比较。

## 5. 第七轮建议（按性价比排序）

1. **C1 横幅图预加载对齐**（1–3 行，风险极低，直击移动端 LCP 29–36 s）：验证后应作为第七轮第一笔。
2. **C2 关键 CSS 内联 + 非关键异步化**（先把 164.9 KB 的 `portal.polish.css` 拆开，57% 规则未用）。
3. **C3 首屏 JS 按路由懒加载**（`v46-51-aitools` 648 KB、`v46-46-overseas` 320 KB 移出首屏同步链）——牵动 P2 惰性注入与 noscript 兜底，须完整回归键盘五路径与禁用 JS 场景。
4. SEO 侧若要做，优先 **N2（lastmod 接时间源）+ N5（数字一致性门禁）**，N1 需先定主域。

明确不做：继续压 DOM 节点数（§3 P3 已证伪）。
