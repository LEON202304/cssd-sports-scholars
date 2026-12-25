# 第五轮实施报告：遗留死样式清理 · 海外名录与工具库惰性挂载 · 五轮对照

采集时间：2026-12-25
基线：`origin/main` `eb195fb`（第三、四轮结束后）
测量环境：本地 `python3 -m http.server` + Playwright(node) / Chromium（`/usr/local/bin/chromium --no-sandbox`），视口 1280×900 与 375×812；线上核验用不带参数的 `https://tiyuxueren.com/index.html`。
所有数字为实测，未做估算填充；测不出来的项标「未测」，不拿近似值充数。

## 1. 一句话结论

三笔提交串行上线，首页元素节点 **9,893 → 4,123（−5,770，−58.3%）**，提前越过「6,000 以下」的目标；
`.cssd-newhome` 遗留的死样式清掉 **66 条规则 / 8,034 字节 raw**；
海外名录与工具库两张卡片墙改为进入视图才建 DOM，加载态各自 **−3,277 / −2,490 节点**。
**但加载耗时未观测到改善**（DCL/load 在噪声内持平略升），收益口径必须按节点数与样式重算规模讲，不能按"更快"讲。

## 2. 提交清单

| # | 提交 | 摘要 | 可单独回滚 |
|---|---|---|---|
| P1 | `f9ea5a1` | `perf(css)`：清理 `.cssd-newhome` / `#kpis` / `#featg` / `#tlist` 遗留死样式（66 条规则，3 个 CSS 内容哈希改名 + 1 个 `portal.polish.css`） | 是，`git revert f9ea5a1` |
| P2 | `b375aa6` | `perf(ov)`：`#ovList` 海外名录改惰性挂载（3 个脚本去初始渲染 + 观察器 + `go('overseas')` 兜底） | 是，`git revert b375aa6` |
| P3 | `12698d8` | `perf(aitools)`：`#at-tools-body` 改惰性挂载（同上套路 + normalizer 子树归一化） | 是，`git revert 12698d8` |

三笔改动互不重叠：P1 只碰 CSS 与 `<link>` 哈希；P2 只碰 3 个 overseas 脚本与其哈希引用；P3 只碰 aitools / ds-normalizer 两个脚本与其哈希引用。任意一笔单独 revert 都不影响另两笔。

## 3. 五轮指标对照（同口径复测）

单位：字节 / 元素节点。`index.html` 体积与 gzip 全部用仓库自带 `scripts/measure-html.mjs`（node zlib -9）复测同一份文件，保证跨轮可比。

| 轮次 | 代表提交 | index.html raw | index.html gzip | 首页 DOM | 三墙节点合计 | 该轮主要动作 |
|---|---|---:|---:|---:|---:|---|
| 第二轮结束 | （阶段二） | 1,173,019 | — | 14,340 | 9,856 | 引擎拆包、HTML 外置资源 |
| 第三轮结束 | `eee10a2` | 183,901 | 42,174 | 14,318 | 9,856 | HTML 1.17MB→184KB、首屏同步 JS 大降、20+20 SEO 静态页、渲染门禁 |
| 第四轮结束 | `9e809fb` | 170,007 | 39,770 | 9,893 | 5,767 | `initHome()` 写入目标迁移、删 `.cssd-newhome`、`#hmtList` 惰性挂载 |
| 第五轮结束 | `12698d8` | 170,007 | 39,768 | **4,123** | **0** | 死样式清理、`#ovList` / `#at-tools-body` 惰性挂载 |

注：
- 第三轮报告里记的 gzip 是 **41,667 B**，那是 CLI `gzip -9` 的结果；本表统一改用 `measure-html.mjs`（node zlib）复测，故第三轮显示 42,174 B。两种实现相差约 1%，跨轮比较只看同一列即可。
- 第四轮 `#hmtList` 改完后三墙为 `#ovList` 3,277 + `#at-tools-body` 2,490，`#hmtList` 已为 0；第五轮三墙全归零。
- 首页 DOM 第四轮记录为 9,892 / 9,893 两种取数（差 1 个节点是取样时刻差异，异步数据落定前后），本表用 9,893。

**`.cssd-newhome` 口径差异（保留双口径，不吞并）**：`docs/reports/dom-budget-assessment.md` 记 **386 节点**，第四轮实测 **439 节点**。
差异来自统计方式：386 是「按 9 个顶层区块逐块数静态标记内元素」的和；439 是 `load+3.5s` 时用 `getElementsByTagName('*')` 数整棵子树，**含 `initHome()` 运行时注入的 KPI 数值卡、推荐卡副标题等生成节点（约 53 个）**。两个数都对，但不能混用在同一条结论里——增速对比用 386，运行时成本用 439。

## 4. 批次 A：死样式清理（`f9ea5a1`）

- 扫描范围：内联 `<style id="cssd-critical">`（0 命中）+ 24 个外链 CSS，去重后 **79 条候选规则**。
- 结论：**删 66 条，保留 13 组**。删除对象全部属于已删旧首页 8 区块的专属类与已弃 `#featg`；HTML 无该元素、JS 无该查询、CSS 无间接依赖，三向核对通过。
- 体积（raw 为准确字节数；gzip 为 CLI `gzip -9`，仅作参考）：

| 文件 | raw 改前 → 改后 | gzip 改前 → 改后 |
|---|---:|---:|
| `seg-home-03.*.css` | 20,264 → 13,636（−6,628） | 4,591 → 3,391（−1,200） |
| `seg-ds83-15.*.css` | 19,447 → 18,763（−684） | 4,859 → 4,651（−208） |
| `seg-viewslightfix3-14.*.css` | 39,801 → 39,651（−150） | 7,199 → 7,140（−59） |
| `portal.polish.css` | 169,342 → 168,770（−572） | 29,320 → 29,206（−114） |
| **合计** | **248,854 → 240,820（−8,034）** | **45,969 → 44,388（−1,581）** |

`index.html` 本身 raw / gzip / 内联 `<style>` 字节三项变化均为 **0**（删除规则全在外链 CSS），这是预期结果而不是漏改。

- **保留清单（看似孤儿、其实仍在用，逐条点名）**：

| 规则 | 引用位置 | 引用方式 |
|---|---|---|
| `#kpis`、`#kpis .kpi`、`#kpis .kn` | `assets/js/v46-43-hero-metrics-js.e8b51121.js:19` | `getElementById('kpis')` 运行时写入 |
| `.kpi` / `.kn` / `.kl` / `.ks` 模板类 | 同文件 `:6–7` | `metricCard()` 字符串模板动态生成 |
| `#kpis.hstrip`、`.kpi+.kpi`、明暗两套共 22 条 | `assets/css/seg-final-12.c9801425.css`、`light-auto.40bcf0cb.css`、`seg-nopssprojectstyle-04.47322b6c.css` | 运行时 DOM 的真实样式来源 |
| `.cssd-jb-stat`（4 条） | `assets/js/polish-opt-js.b3cce65f.js:79` | `querySelectorAll('#vw-home .cssd-jb-stat b')` |
| `.cssd-stat` / `.cssd-stats` 兜底 | `polish-opt-js:121–122` | `#kpis.cssd-stats .cssd-stat b`、`#kpis .kn` |
| `.cssd-card` / `.cssd-sec-head` 及其后代 | `index.html:1113`（`<section class="cssd-card" id="wechat-section">`） | 活块，运行时由 `home-projects-showcase.51ee31a7.js` 搬进 portal |
| `#featg,.sg,.hg,.instg,…` 混合选择器 4 条 | `index.html:1245`（`<div class="sg" id="scgrid">`） | 兄弟类仍在用，整体保留不拆 |

- **等价性验证方式（比像素更硬的一条）**：把 61 条被删选择器逐条丢给 `document.querySelectorAll`，在首页 load 后实测——**命中 0 条**（5 条含伪类的选择器剥离伪类后仍 0 命中）。选择器零命中即可证明其删除不可能改变渲染，这比像素比对更能定性。
- 门禁：`preflight.mjs` 五项全 PASS；`check-legacy-refs` 旧单体引用 0；四视口 × 七路由像素比对 23/28 张 0.0000%，5 张超阈（0.058%–0.99%），差异集中在首页异步列表/KPI 计数（截图捕获到加载中途的卡片数差异），**经裁切对照确认版式、配色、字号一致**；该项保留为「环境噪声未彻底排除」的已知瑕疵，不作为样式回归结论。

## 5. 批次 B：`#ovList` 海外名录惰性挂载（`b375aa6`）

| 指标 | 改前（1280×900） | 改后（1280×900） | 改后（375×812） |
|---|---:|---:|---:|
| 首页全页元素节点 | 9,893 | **6,613** | 6,613 |
| `#ovList` 加载态子树节点 | 3,277 | **0** | 0 |
| 首次进入 `go('overseas')` 渲染完成 | 0 ms（内容在加载期已建好，成本记在加载阶段） | **15 ms**（35/15/13，3 次中位） | **15 ms**（27/15/15） |
| 二次进入（不重建） | — | 197–205 ms（路由切换本体，与墙无关） | 198–203 ms |

等价性（线上复测同值）：139 张卡、无人像 66、下拉 23/5/3、信息条「139 / 139 位 · 73 位配官网页人像」、首卡谷香丽 A001、末卡 Zhaojing Chen、73 张人像、278 个链接；搜索「张」= 6 卡；`#overseas` 深链直达 139 卡不空白；pageerror 0。
`#ovList` 由三个脚本接力渲染（v46-46 基础卡 / v46-48 增强 / v46-49 终稿），本轮去掉了前两个脚本的**初始**渲染，保留筛选回调绑定与下拉填充，终稿逻辑未改。

## 6. 批次 C：`#at-tools-body` 工具库惰性挂载（`12698d8`）

| 指标 | 改前（1280） | 改后（1280） | 改后（375） |
|---|---:|---:|---:|
| 首页全页元素节点 | 6,613 | **4,123** | 4,123 |
| `#at-tools-body` 加载态子树节点 | 2,490 | **0** | 0 |
| 首次进入 `go('aitools')` 渲染完成 | 0 ms（加载期已建好） | **106 ms**（121/104/106） | **115 ms**（115/125/109） |
| 二次进入（不重建） | — | 205–209 ms | 198–202 ms |

前置判定：`index.html` 源码中 `at-card` 出现 0 次、`#at-tools-body` 不存在，265 条工具 / 21 组数据全在 JS bundle 的 `CATS` 数组里——**纯 JS 运行时渲染，静态 HTML 与落地页无副本**，因此惰性挂载不损伤既有 SEO（原本爬虫也只能拿到 JS 渲染结果）。
等价性：265 卡 / 21 组，名称、描述、标签、href、target、rel 逐项一致且顺序一致；筛选「Zotero」=1、建议词「开源」=25；`#aitools` 深链与 `?view=aitools` 均完整渲染；二次进入保留筛选态且不重建；pageerror 0。
附带一处兼容改动：`assets/js/ds-normalizer-83.*.js` 的 `run(root)` 改为接受可选根节点并暴露 `window.__cssdDSRun`，用于给惰性建成的卡片补跑样式归一化（不加这一步，卡片字号会从 12px 漂到 12.48px）；原有 `kick()` / `hashchange` 全量遍历行为不变。

## 7. 加载耗时：如实记录（未改善）

同一台机器、同一端口、冷启动后各跑 3 次取中位：

| 指标 | 改前 `eb195fb` | 改后 `12698d8` | 结论 |
|---|---:|---:|---|
| DOMContentLoaded | 384 ms | 429 ms | 在 ±200ms 噪声内，未见改善 |
| load | 408 ms | 464 ms | 同上，略升 |
| 加载态元素节点 | 9,872 | 4,102 | −5,770 |

也就是说：**节点数降了 58%，但本地加载耗时没有变快**。原因是这条链路的瓶颈不在 DOM 构建（本地磁盘 + 无网络延迟 + 强 CPU），而在脚本解析与执行；把卡片构建从加载期挪到首次进入，只是换了成本发生的位置。真实收益应表述为：解析/样式重算规模、内存占用、`display:none` 大树的常驻成本、以及中低端移动设备上的主线程占用——这些本轮**未实测**，不下结论。

## 8. 线上核验（三次推送各一次，均在不带参数 URL 上完成）

| 提交 | 线上生效耗时 | index.html raw / gzip（实测） | 首页 DOM | 关键校验 |
|---|---|---:|---:|---|
| `f9ea5a1` | 推送后 60 s | 170,007 / 39,255 | 9,893 | 新哈希 CSS `200`（13,636 B）、旧哈希已不再被引用；`preflight --base 线上` 5/5 PASS |
| `b375aa6` | 推送后 80 s | 170,007 / 39,253 | 6,613 | 新 overseas 脚本 `200`（91,453 B）；线上海外名录 139 卡、搜索/重置/深链一致；5/5 PASS |
| `12698d8` | 推送后 60 s | 170,007 / 39,249 | 4,123 | aitools `200`（41,122 B）、normalizer `200`（6,307 B）；线上 265 卡 / 21 组、139 卡名录均一致；5/5 PASS |

（线上 gzip 为 CLI `gzip -9` 复算值，与 CDN 实际传输体积同一量级；`/index.html` 的 `content-length` 恒为 170,007 B，因为三笔改动都没有增删 index.html 的字节，只换了哈希引用名。）

## 9. 验收口径逐条对照

| 你的要求 | 结果 |
|---|---|
| 只 allowed organizer 推 main，sub-agent 只在分支提交 | 满足：三路各自 `perf/*` 分支提交，由整合方 cherry-pick 后单线推送 |
| 串行推送、一次一主题、推前 fetch/rebase | 满足：P1→P2→P3，每次推前 `fetch` 且 `origin/main` 未被他方推进 |
| 推后 10 分钟内线上核验 | 满足：60/80/60 秒生效，均在窗口内 |
| 任一步核验不通过立即回滚 | 未触发（三步均 5/5 通过，故无 revert） |
| P1 给 raw/gzip/CSS 差值 + 保留规则清单 | 满足（第 4 节） |
| P2/P3 节点降幅 ≥50% | 满足：两墙加载态子树 **100%** 归零 |
| P2/P3 进入视图耗时下降 | **不满足，且已如实记为设计取舍**：首次进入从 0ms（加载期已建好）变为 15ms / 106ms，成本发生位置后移；二次进入不重建 |
| 首页 DOM 到 6,000 以下 | 满足：4,123 |
| 不碰首屏活块 / noscript / SEO 页 / sitemap / 旧单体备份 | 满足（`check-legacy-refs` 0 引用，旧包仍在库内留档） |

## 10. 遗留项与下一刀建议

1. **`#fins-dl`（机构检索下拉，573 节点）+ 35 个筛选下拉的 782 个 `<option>`**：改为首次聚焦时注入，预估 −1,000 上下；需 `<noscript>` 兜底并复验键盘可达性。改动代价低，但会动到首屏上方的筛选条，属「首屏活块」，本轮按约定不碰。
2. **同构 `.vw` 壳子收敛**（30 套页头/工具栏/空态），预估 −600~−900；影响全部路由，回归面大，建议单独一轮。
3. **排版碎片**（`<b>` 592 + `<span>` 2,145，KPI 的「数值+单位」拆成两个节点）：纯样式改造，但需要同步改 `metricCard()` 模板与 CSS 计数，收益 −400~−600，风险低。
4. **P1 未清的混合选择器与死样式**：`#featg,.sg,...` 4 条因兄弟类仍在用而整体保留，可拆选择器后只删 `#featg` 部分；另有 5 条含伪类的规则因脚本无法直接判定归属而未纳入候选。
5. **像素比对噪声**：需要一套「同树双拍噪声地板」再判 P1 的 5 张超阈截图，否则该瑕疵会一直挂着。
6. **`docs/reports/split-manifest.json` 记录的仍是旧哈希文件名**（纯报告文件，不在门禁范围），下次碰拆包时一并刷新。

## 11. CI 渲染门禁：你只需做一步

门禁脚本 `docs/ci/render-gate.yml` 已在仓库里，但当前 PAT 缺 `workflow` scope，推送 `.github/workflows/` 会被 GitHub 整次拒绝（`refusing to allow a Personal Access Token to create or update workflow ... without 'workflow' scope`）。

一步启用：打开
`https://github.com/LEON202304/cssd-sports-scholars/new/main?filename=.github/workflows/render-gate.yml`
把 `docs/ci/render-gate.yml` 的内容整段粘进去并提交（原文可直接取 `https://raw.githubusercontent.com/LEON202304/cssd-sports-scholars/main/docs/ci/render-gate.yml`）。

**未启用期间的口径**：渲染门禁**没有**在 CI 上强制，一切以本地 `node scripts/preflight.mjs --base <URL>` 兜底；本轮三次推送的 5/5 绿均为本地/线上手工执行结果，不代表仓库已有自动化保护。启用后建议同时把「推前必跑 preflight」写进发布标准。

## 12. 回滚

```bash
git revert 12698d8   # 只回滚工具库惰性挂载
git revert b375aa6   # 只回滚海外名录惰性挂载
git revert f9ea5a1   # 只回滚死样式清理
# 整体退回第四轮结束：
git revert 12698d8 b375aa6 f9ea5a1
```

三笔互不依赖，可任意单笔回滚；回滚后各自的 CSS/JS 哈希引用会随 rename 一并复原，`cache-bust --check` 仍会通过。
