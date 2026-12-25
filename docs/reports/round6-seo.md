# 第六轮审计报告：内容与 SEO 四项核验（sitemap / head meta / manifest·ld+json / 域名冲突）

审计时间：2026-12-25（北京时间）
基线：`16150ba`（`perf6/p5` 工作树，与 `origin/main` 持平）
线上：`https://tiyuxueren.com`（EdgeOne 主站）；镜像 `https://leon202304.github.io/cssd-sports-scholars/`
本地：`http://127.0.0.1:8835/`（`python3 -m http.server`，工作树 `wt6-p5`）
口径：每条结论给文件路径:行号 或线上 URL + 实测输出；本地与线上不一致处单独指出。运行时数字以无头浏览器（Chromium `/usr/local/bin/chromium`，`networkidle` + 2.5s 等待）读取的全局量与页面可见 KPI 为准，不照抄旧报告。中间产物在 `wt6-p5-analysis/`（`headless-result.json`、`online-index.html`、在线 sitemap 与样例页）。

## 0. 汇总表

| # | 审计项 | 状态 | 关键证据 | 若未修 / 部分修复的影响 |
|---|---|---|---|---|
| 1 | sitemap `lastmod` 随内容更新自动刷新 | **部分修复（未达标）** | 42 条 URL 本地/线上全部 200；但 40 条学者/机构页 `lastmod` = 脚本生成日批量盖戳（`scripts/seo-pages-generator.mjs:36,425-426`），2 条核心页 `lastmod` 硬编码（`scripts/seo-pages-generator.mjs:422-423`）；每日 bot 工作流不调用生成器（`.github/workflows/update-papers.yml`） | 搜索引擎收不到真实更新信号；核心页 lastmod 长期陈旧；学者/机构页内容若变动，`lastmod` 仍停在生成日，弱化 sitemap 新鲜度信号 |
| 2 | head 只剩一套 meta，数字与运行时一致 | **已修** | 本地/线上 `title`、`description`、`og:title`、`og:description`、`og:url`、`canonical` 各 1 份（无头浏览器计数均为 1）；运行时 S.length=6273、机构=595、项目=3164，与 meta 数字 6,273 / 595 / 3,164 一致；旧两代数字 5,800+/560、6,176/571 全文无残留 | 无 |
| 3 | manifest.json / ld+json 数字与运行时一致 | **已修** | `manifest.json:4` 数字 6,273 / 595 / 3,164；`index.html:40-68` ld+json 两个节点（WebSite、Dataset）同为 6,273 / 595 / 3,164；与运行时一致；本地与线上 manifest、index 字节一致 | 无（文案小瑕疵见 N3） |
| 4 | head 重复/冲突项、域名一致性 | **部分修复（主域口径待确认）** | canonical 与 og:url 各自唯一、同源（均 `https://www.tiyuxueren.com/`）；无 GitHub Pages 镜像域名混入；但 README 标注主站为 apex `tiyuxueren.com`（`README.md:5`），代码内 canonical/og:url/sitemap/robots/ld+json 全用 `www.`，且 apex 与 www 均 200、互相无 301 | 若主域实为 apex，当前 canonical/sitemap 指向 www 属规范域选择偏差；双域并存且无跳转，存在重复内容风险，需整合方确认主域后统一 |

---

## 1. 项 1：sitemap `lastmod` 是否随内容更新自动刷新 —— **部分修复（未达标）**

### 1.1 规模与可用性（已核实）

- sitemap 为索引结构：`sitemap.xml`（兼容副本）= `sitemap-index.xml`，索引三个子表；合计 **42 条 URL**：核心 2 + 学者 20 + 机构 20。
  - `sitemap-core.xml`：2 条；`sitemap-scholars.xml`：20 条；`sitemap-institutions.xml`：20 条（`grep -c '<loc>'` 实测）。
- URL 可达性（实测）：
  - 线上 42 条逐条 HEAD/GET：**全部 200**（脚本并发校验，non-200 = none）。
  - 本地 42 条：**全部 200**；抽样 5 条（`/`、`/thinktanks.html`、`/scholar/3.html`、`/scholar/15.html`、`/institution/北京体育大学.html` 编码形式）本地与线上均 200。
  - 本地/线上 4 个 sitemap 文件 `diff -q` 全部 identical。

### 1.2 lastmod 与真实内容时间比对

| 分组 | lastmod 取值 | 内容文件最后提交时间（git log） | 判定 |
|---|---|---|---|
| 学者 20 条（`sitemap-scholars.xml`） | 全部 `2026-12-25` | 对应 `scholar/*.html` 均在 `f087995`（2026-12-25 00:48:33）一次性生成；底层 `scholars-chunk-*.js` 最近提交 2026-12-25 08:29 | 当天恰好相等，但**机制上不接 git 时间、也不接数据时间** |
| 机构 20 条（`sitemap-institutions.xml`） | 全部 `2026-12-25` | 同上，`f087995` 一次性生成 | 同上 |
| 首页 `/`（`sitemap-core.xml:4`） | `2026-10-05` | `index.html` 最近提交 2026-12-25 13:15:42（当日多笔 perf 提交） | **陈旧**，lastmod 落后内容约 81 天 |
| `thinktanks.html`（`sitemap-core.xml:8`） | `2026-10-27` | 最近提交 2026-11-19 09:46:11 | **陈旧**，落后约 23 天 |
| 索引子表 lastmod（`sitemap.xml` / `sitemap-index.xml`） | `2026-12-25` | 同生成日 | 批量盖戳，非子表实际内容时间 |

### 1.3 成因定位（代码实测）

- **核心 2 条：静态手写硬编码**。`scripts/seo-pages-generator.mjs:421-423`：
  ```js
  // 核心页（保留基线 sitemap 既有条目与 lastmod，不改动历史日期）
  const coreUrls = [
    { loc: `${SITE}/`, lastmod: '2026-10-05', ... },
    { loc: `${SITE}/thinktanks.html`, lastmod: '2026-10-27', ... },
  ];
  ```
  日期写死在源码里，不读取 git log，也不读取数据文件更新日期。
- **学者/机构 40 条：生成脚本用本地生成日期批量盖戳**。`scripts/seo-pages-generator.mjs:36`：
  ```js
  const GENERATED_AT = `${_now.getFullYear()}-...-${...}`; // lastmod 依据：脚本本地生成时间
  ```
  `:425-426` 学者/机构条目 `lastmod: GENERATED_AT`；即每次手动跑生成器时，40 条统一盖上当天日期，**不是按条目对应学者/机构的实际更新时间**。
- **日常自动更新链路不经过生成器**。`.github/workflows/update-papers.yml` 只提交 `latest_papers.json / news-snapshot.json / xuejie-snapshot.json / daily-dynamics.json`，步骤中不调用 `seo-pages-generator.mjs`；全仓库检索 `seo-pages-generator`，仅脚本头注释与手动用法，无 workflow 或 CI 引用。因此每日学术动态更新后，sitemap 与 SEO 静态页都不会自动重生成。
- 结论：**lastmod 不会随内容更新自动刷新**。当前学者/机构条目的 `2026-12-25` 只是生成器当天运行的印记；核心两条则是基线遗留的陈旧日期。

### 1.4 线上一致性

线上 `sitemap-core.xml` 仍为 `2026-10-05 / 2026-10-27`，学者/机构子表 `2026-12-25`，与本地一致；线上 sitemap 索引指向 `https://www.tiyuxueren.com/sitemap-*.xml`（见项 4 域名口径）。

---

## 2. 项 2：head 是否只剩一套 meta，数字是否与运行时一致 —— **已修**

### 2.1 唯一性计数（无头浏览器读取服务端渲染后 DOM）

| 标签 | 本地份数 | 线上份数 | 证据 |
|---|---:|---:|---|
| `<title>` | 1 | 1 | `index.html:835`；headless `counts.title=1`（local/online 同） |
| `<meta name="description">` | 1 | 1 | `index.html:5`；headless `description=1` |
| `<meta property="og:title">` | 1 | 1 | `index.html:24`；headless `og_title=1` |
| `<meta property="og:description">` | 1 | 1 | `index.html:25`；headless `og_description=1` |
| `<meta property="og:url">` | 1 | 1 | `index.html:26`；headless `og_url=1` |
| `<link rel="canonical">` | 1 | 1 | `index.html:4`；headless `canonical=1` |

`index.html:3` 注释为「SEO & 规范链接（合并去重后的唯一一套）」，与实测一致。

### 2.2 数字与运行时比对

无头浏览器实测（`wt6-p5-analysis/headless-result.json`，local 与 online 同值）：

| 指标 | 运行时实测 | head/meta 文案 | 静态可见 KPI | 一致 |
|---|---:|---:|---:|---:|
| 收录学者 | `S.length = 6273` | 6,273（`index.html:5,25,36`） | 6,273（`index.html:906,1374,1963`；`.sp-metrics` 渲染块 6,273） | ✅ |
| 覆盖机构 | `inst_n = 595` | 595（同上） | 595 | ✅ |
| 国家社科项目 | `NOPSS_SPORTS_PROJECTS = 3164` | 3,164 | 3,164 | ✅ |
| 期刊数 | 164（`data/stats.json`） | 164（`index.html:906`） | 164 | ✅ |

`data/stats.json`（2026-12-25 00:31 由 headless Chromium 读运行时全局量生成）：`scholars 6273 / institutions 595 / journals 164 / nopss_projects 3164`，与本轮无头复测一致。

### 2.3 历史两套 meta 残留排查

- 本地 `index.html`、40 个 SEO 静态页、`manifest.json`、ld+json 中检索旧两代数字 `5,800 / 5,800+`、`6,176 / 6176`、`571`、`560`：无业务数字命中（`560` 仅为 SVG `viewBox` 尺寸，见 `index.html:1503,1509`）。
- 线上 `https://tiyuxueren.com/` 实测数字频次：`6,273` ×8、`595` ×7、`3,164` ×7，无 `5,800 / 6,176 / 571`。
- `index.html` 本地与线上字节一致（170,007 B，`diff -q` identical）。

### 2.4 SEO 静态页（20 学者 + 20 机构）抽查

脚本遍历 40 页：`canonical`、`og:url`、`description`、`<h1>` 各 1 份，无重复；`canonical` 与 `og:url` 逐条相等；线上抽样 `scholar/3.html`、`institution/北京体育大学.html` 与本地 `diff -q` identical。

---

## 3. 项 3：manifest.json 与结构化数据数字一致性 —— **已修**

### 3.1 manifest.json

`manifest.json:4`：
> "收录 6,273 位体育学领域学者与运动医学专家、595 家高校医院与科研机构、3,164 项国家社科基金项目记录及前沿学术动态。"

- 数字 6,273 / 595 / 3,164 与运行时（6273 / 595 / 3164）一致；manifest 内无其他数量型数字（无版本号、条目数等）。
- 本地 `manifest.json` 与线上 `https://tiyuxueren.com/manifest.json` `diff -q` identical；`manifest.json` 含 `name / short_name / description / start_url / display / theme_color / icons`，未收录学者/机构计数以外的口径。
- 适用说明：manifest 带数字，故按任务要求核对 manifest；同时复核了 ld+json（下条）。

### 3.2 `application/ld+json`

`index.html:40-68` 仅一段 ld+json，`@graph` 两个节点：

- WebSite 节点：`description` 含 6,273 / 595 / 3,164；`url` 与 SearchAction `urlTemplate` 用 `https://www.tiyuxueren.com/`。
- Dataset 节点：`description` 含 6,273 / 595 / 3,164。

两处数字与运行时一致；线上首页 ld+json 文本与本地一致（headless `ldjson` 字段 local/online 同值）。

### 3.3 未发现的问题

- 无第二套 ld+json；无 JSON 解析报错（浏览器内未抛结构化数据异常）。
- 小瑕疵（文案层面，非数字问题）见 N3。

---

## 4. 项 4：head 重复/冲突项与域名一致性 —— **部分修复（主域口径待确认）**

### 4.1 canonical 与 og:url

- `index.html:4` canonical：`https://www.tiyuxueren.com/`
- `index.html:26` og:url：`https://www.tiyuxueren.com/`
- 二者**同源、同路径**；40 个 SEO 静态页逐条 `canonical == og:url`，主机全部为 `www.tiyuxueren.com`（脚本统计 80 个 URL 主机无其他值）。
- og:image（`index.html:27`）、twitter:image（`:37`）同为 `https://www.tiyuxueren.com/og-image.png`；线上 og-image 返回 200 `image/png`。
- head 内无 `http://` 明文引用（`index.html:1-40` 实测），无混合内容。

### 4.2 旧域名 / 镜像域名残留排查

- 全仓库 HTML/XML/JSON/脚本检索 `github.io`、`githubusercontent`、`gitee`、`gitlab`：命中仅两处，均非规范链接：
  - `assets/js/v46-51-aitools-js.bbd65c98.js:132`：第三方工具 CopyTranslator 的外链 `https://copytranslator.github.io/`；
  - `enhanced-scholars.js:1049`：仓库 Issues 反馈链接 `https://github.com/LEON202304/cssd-sports-scholars/issues/...`。
- 线上 GitHub Pages 镜像首页 `<link rel="canonical">` 与 `og:url` 均回指 `https://www.tiyuxueren.com/`，镜像页未把自身域名写进规范链接（实测镜像 200，canonical 输出 www 主域）。

### 4.3 主域口径冲突（需整合方确认）

- `README.md:5` 标注：**主站（推荐）**：`https://tiyuxueren.com`（apex）；`:6` 镜像为 GitHub Pages。
- 代码内规范链接、sitemap loc、robots Sitemap、ld+json url、生成器 `SITE` 常量（`scripts/seo-pages-generator.mjs:34`）全部使用 **`www.tiyuxueren.com`**。
- 实测 apex 与 www 独立返回 200，`curl -IL` 二者均无 301/302 跳转（apex 终态 `https://tiyuxueren.com/`，www 终态 `https://www.tiyuxueren.com/`），响应头 etag 相同（`0e5b53f2…`），即同一内容双域并存、未做规范化跳转。
- 判定：canonical 与 og:url 彼此一致、无旧域混入（这部分已修）；但**规范域选 apex 还是 www，文档与代码口径不一致**。若 EdgeOne 主域实际为 apex，则当前 canonical/sitemap 指向 www 属规范域偏差；若主域为 www，则 README 与访问入口描述需对齐，并建议配一条 apex→www 301。此项需整合方在控制台确认主域后定夺，本轮不擅改。

### 4.4 robots.txt

- `robots.txt`：`Allow: /`；`Disallow: /_verify/ /_boot_test/ /_backup_*/ /*.json$`；`Sitemap: https://www.tiyuxueren.com/sitemap-index.xml`（与 www 口径一致；本地/线上相同）。
- 未屏蔽 `nse2026.html / nssf2026.html / redesign-home.html` 等根目录专题/草稿页，详见 N4。

---

## 5. 本轮新发现（含代价与风险评估，未动手修改）

| 编号 | 新发现 | 证据 | 修复代价 | 风险/优先级 |
|---|---|---|---|---|
| N1 | 主域口径不一致：README 主站为 apex，代码规范链接全用 www，双域无 301 | `README.md:5`；`index.html:4,26`；`scripts/seo-pages-generator.mjs:34`；`robots.txt`；curl 双 200 无跳转 | 低：先定主域，再全局替换域名常量 + 一处 EdgeOne 规则引擎 301；生成器 `SITE` 常量单点改起 | 中：双域重复内容可能分散收录权重；canonical 选错域会削弱目标域排名信号 |
| N2 | sitemap lastmod 未接任何时间源（项 1 根因）：核心页硬编码、学者/机构页批量盖生成日，bot 链路不重跑生成器 | `scripts/seo-pages-generator.mjs:36,422-426`；`.github/workflows/update-papers.yml` | 中：最小改法见 §6；要做到条目级真实 lastmod，需把数据更新时间带入生成器 | 中：短期不影响收录，长期 sitemap 新鲜度信号失真 |
| N3 | manifest 名称/文案与 head 标题不一致：`manifest.json:2` name「体育学人 - 中国体育学者综合数据库」，head title「体育学人 · 中国体育学术资源数据库」；manifest description 也少了"学科/院校/人才称号交叉检索"口径 | `manifest.json:2,4`；`index.html:23-25,835` | 低：纯文案对齐 | 低：仅 PWA 名称与分享摘要观感差异，不影响抓取 |
| N4 | 根目录专题/草稿页公开可达：`redesign-home.html` 无 `robots` noindex；`nse2026.html`、`nssf2026.html` 未入 sitemap；`home-v2-preview.html`、`home-v3-preview.html` 已带 `noindex,nofollow`（合规） | 本地文件 + 线上均 200；逐页 title/robots 实测 | 低：给 `redesign-home.html` 加 noindex；决定 nse/nssf 是正式页（补入 sitemap）还是草稿（加 noindex） | 低：散页被索引后可能稀释首页主题相关性 |
| N5 | 无 CI/门禁校验 meta、ld+json、manifest 数字与运行时一致；现有 CI 仅 `cache-bust-check.yml` 守哈希漂移，`update-papers.yml` 只提交数据 JSON | `.github/workflows/` 两文件；检索无数字一致性校验 | 中：可在 preflight/门禁中加一条断言（运行时计数 vs HTML/manifest 数字） | 中：数据持续增长后，静态文案易再次与运行时漂移（本轮 6,273/595/3,164 即人工对齐结果） |
| N6 | 预览/专题 HTML 散落在仓库根目录（`home-v2-preview.html`、`home-v3-preview.html`、`redesign-home.html`、`nse2026.html`、`nssf2026.html`、`404.html`），与 SEO 正式页混排 | `ls *.html` | 低：归置到 `docs/` 或 `_preview/` 目录并同步路径引用 | 低：可维护性问题，非线上缺陷 |

## 6. 若下一轮修：最小改动建议（供整合方决策，本轮未改代码）

1. **项 1（最小、安全）**：
   - 先改核心两条：`scripts/seo-pages-generator.mjs:422-423` 的硬编码日期，改为生成时取 `git log -1 --format=%cs -- index.html`、`-- thinktanks.html` 的最近提交日期（无 git 环境时回退数据文件 mtime）；不触碰 20+20 页面结构。
   - 学者/机构条目：短期可维持 `GENERATED_AT`；若要真实 lastmod，需在生成器内按条目读取对应学者/机构在分片数据中的最近更新字段，并把生成步骤挂进 `update-papers.yml`（数据变更后顺带重生成）。
   - 不建议在本轮直接改：需先确认生成器在 CI 环境可用、产物可提交。
2. **项 4 / N1（先决策后动手）**：整合方确认 EdgeOne 主域后二选一——
   - 主域为 apex：把 `scripts/seo-pages-generator.mjs:34` `SITE`、`index.html` canonical/og:url/og:image、`robots.txt` Sitemap、ld+json url 统一为 `https://tiyuxueren.com`，并在 EdgeOne 配 `www → apex` 301；
   - 主域为 www：仅更新 `README.md:5` 入口表述，并配 `apex → www` 301。
3. **N3**：把 `manifest.json` 的 `name`/`description` 与 head title/description 文案对齐（纯字符串，不改图标与 start_url）。
4. **N4**：`redesign-home.html` 加 `<meta name="robots" content="noindex,nofollow">`；nse2026/nssf2026 明确归属：正式页则补进 sitemap-core，草稿页则加 noindex。
5. **N5**：在 `scripts/preflight.mjs` 或 CI 增加一条断言：解析运行时计数（或 `data/stats.json`）与 `index.html`/`manifest.json`/ld+json 中的数字一致性，漂移即门禁失败。

## 7. 本地与线上一致性结论

- `index.html`、`manifest.json`、4 个 sitemap、抽样 `scholar/3.html`、`institution/北京体育大学.html`：本地与线上 `diff -q` 全部 identical；headless 读取的 meta 份数、数字、canonical/og:url 本地与线上同值。
- 本轮未发现本地/线上内容不一致；唯一待确认项为主域口径（§4.3），与部署配置有关，代码两侧目前自洽。
