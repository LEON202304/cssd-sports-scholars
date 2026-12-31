# 中国体育学人才综合数据库（CSSD）

> **首页结构已变更（PR #88）**：原应用现为 `db.html`；`index.html` 由 `scripts/build-home.py` 生成，禁止手改。下文提到的应用 `index.html` 一律指 `db.html`。详见 [AGENTS.md](AGENTS.md)。

**China Sports Scholars Database** · 面向体育学学科建设、师资分析、院校对标与人才评价的开放数据平台。

- **主站（推荐，国内加速访问）**：<https://tiyuxueren.com>
- **镜像（GitHub Pages，作为备份）**：<https://leon202304.github.io/cssd-sports-scholars/>
- **规范化域名**：以 apex `tiyuxueren.com` 为准；`www.tiyuxueren.com` 一律 301 到 apex。站内 canonical、`og:url`、sitemap、`robots.txt`、JSON-LD 与 `manifest.json` 全部使用 apex。

---

## 项目简介

CSSD 是一个纯静态、可离线运行的学术资源数据库，系统整理全国体育学者的基本信息、研究方向、人才头衔、所属机构与科研项目，支持按学科方向、院校类型、人才计划、学位授权点与研究主题进行交叉检索与分析。所有数据来源于各高校、医院及科研机构官方公开信息，不依赖数据库服务器与后端接口。

**当前规模（截至 2026-10-10，v4.6-87）：**

| 指标 | 数量 |
|---|---|
| 收录学者 | 6,176 人 |
| 覆盖高校、医院与科研机构 | 571 所 |
| 收录学术期刊 | 241 种 |
| 科研项目记录（国家社科基金体育学） | 3,056 项 |
| 海外华人学者（独立分栏） | 见站点 KPI（`CSSD_OVERSEAS_SCHOLARS.length`，不并入主库） |

## 功能模块

- **学者目录**：按姓名、单位、研究方向、人才称号的高级检索与筛选
- **机构导航**：体育院校、师范院校、综合大学、附属医院与科研院所
- **学科体系**：研究生四大类（体育教育训练学、体育人文社会学、运动人体科学、民族传统体育学）与本科体育学类 18 个专业
- **人才专栏**：长江学者、青年人才、博士点院校、学位授权点
- **学术动态**：重点期刊最新论文与学界会议/荣誉，每日自动更新
- **每日动态**：体育学 12 种 C 刊官网 + 全国 14 所体育院校官网新闻公告的当日聚合（首页频道）
- **期刊导航**：国内体育 C 刊/北大核心与国际 SSCI/SCI 期刊（含中科院分区、影响因子）
- **项目查询**：国家社科基金体育学项目（1997—至今），与学者目录打通

## 技术架构

- **纯静态站点，无构建步骤**：HTML / CSS / 原生 JavaScript，直接由 CDN 托管
- **数据分层**：
  - `sports-*.js`：主数据（学者、机构、期刊、项目），文件名带内容哈希，可长缓存
  - `latest_papers.json` / `news-snapshot.json` / `xuejie-snapshot.json` / `daily-dynamics.json`：每日更新的动态数据（短缓存）
  - `portal.<hash>.css/js`、`portal.premium.<hash>.css`、`home-news/xuejie.<hash>.js`：界面与首页脚本（内容哈希，immutable）
  - `portal.polish.css` / `home-daily.js`：迭代用固定名（短缓存）
- **部署**：
  - 主站由 **EdgeOne Pages** 托管（国内加速、HTTPS、安全响应头与缓存策略见 `edgeone.json`）
  - 镜像由 **GitHub Pages** 自动构建
  - 内容源均为 `main`；镜像随 `main` 更新，主站从 `release` 分支构建，由 `publish-release.yml` 每天集中同步 3 次（北京时间 08:00、13:00、20:00 后）

## 缓存与发布（cache-bust）

EdgeOne 对带内容哈希的资产（`portal.<hash>.js/css`、`sports-*.js`、`home-news.<hash>.js`、`home-xuejie.<hash>.js`、`portal.premium.<hash>.css`）下发 `Cache-Control: immutable; max-age=31536000`。**内容变了必须换新文件名**，并同步更新 `index.html` 里的 `<link>` / `<script>` / `preload`；禁止把新字节写回旧的 immutable 文件名（否则用户普通刷新仍可能拿到旧壳）。

固定短缓存、本脚本不哈希的文件：`portal.polish.css`、`home-daily.js`，以及每日 JSON（`latest_papers.json` / `news-snapshot.json` / `xuejie-snapshot.json` / `daily-dynamics.json`）。

**改完壳或数据后的发布步骤：**

1. 编辑资产（如 `portal.*.js`、数据脚本等）
2. 在仓库根目录执行：`node scripts/cache-bust.mjs`（会按 sha256 前 8 位重命名，并改 HTML 引用）
3. 可选自检：`node scripts/cache-bust.mjs --check`（有漂移则 exit 1）
4. 把**新文件名 + 更新后的 HTML** 一起提交并推到 `main`（旧 hash 文件可留在 Git 历史；CDN 上旧对象自然过期即可）
5. GitHub Pages 随 `main` 发布，EdgeOne 主站每天集中发布 3 次（急用可手动运行 `publish-release.yml`）；勿只覆盖旧 immutable 路径

`--dry` 可只看计划不落盘。

## 首页 HTML 拆包与预算（≤200KB）

`index.html` 的内联样式与内联脚本已外置到 `assets/css/`、`assets/js/`（文件名带内容哈希），
只保留首屏关键 CSS（`#cssd-critical`，约 36KB）与 JSON-LD。维护方式：

```bash
node scripts/build-perf-split.mjs --analyze   # 只看分布（需本地服务 + Chromium）
node scripts/build-perf-split.mjs --build     # 重新拆包并自动压缩
node scripts/build-perf-split.mjs --minify    # 仅做结构无损压缩（删独占整行注释 + 行首缩进）
node scripts/build-perf-split.mjs --check     # CI：资产哈希 + 内联清零 + raw ≤204,800B
```

压缩规则：`<script>/<style>/<textarea>/<pre>` 内文逐字节保留，只删换行后的缩进（换行本身保留），
所以行内元素间距与文本折行不变；改完请用 `scripts/preflight_render.py` 四视口核验。

首页推荐卡（`#featg` 8 卡、`#sp-people` 人物卡）的数据分两级：索引级先渲染，`home-rec-cards.js`
在空闲时只预取这 8 人所在学科的分片，到位后重绘；卡片副标题口径为「学科名称」，不回落职称。

## 自动化：学术动态每日更新

每日由 **GitHub Actions**（`.github/workflows/update-papers.yml`，北京时间约 07:17）自动运行 `update_latest_papers.py`、`update_xuejie_news.py` 与 `update_daily_dynamics.py`，抓取期刊最新论文、学界动态与每日动态日报，按标题去重合并写入四个 JSON；**有变化才提交到 `main`，GitHub Pages 镜像随即发布，EdgeOne 主站在下一个集中发布时段更新**。

**数据来源（均为公开页面，不处理登录与验证码）：**

- **国内期刊官网目录（TOC）**：
  - 仁和 xml-journal：《体育科学》《上海体育大学学报》
  - 知网腾云 cbpt：《中国体育科技》《天津体育学院学报》《体育与科学》《西安体育学院学报》
  - 玛格泰克 magtech：《武汉体育学院学报》《沈阳体育学院学报》
  - 南京体育学院期刊中心 nsi：《体育学研究》
  - WKG 期刊官网：《北京体育大学学报》
  - 编辑部官网：《体育学刊》
  - （《成都体育学院学报》官网启用人机验证，按规则不抓取）
- **院校官网（每日动态频道，14 所）**：北京体育大学、上海体育大学、武汉体育学院、成都体育学院、沈阳体育学院、天津体育学院、广州体育学院、西安体育学院、首都体育学院、南京体育学院、山东体育学院、河北体育学院、吉林体育学院、哈尔滨体育学院
- **国外期刊（Crossref 公开 API，链接指向 doi.org）**：
  *British Journal of Sports Medicine*、*Sports Medicine*、*Journal of Sport and Health Science*、*Medicine & Science in Sports & Exercise*、*Journal of Sports Sciences*、*Scandinavian Journal of Medicine & Science in Sports*

**容错与触发：**
- 每个数据源独立超时与重试，单源失败不影响其他源；全部失败或抓到 0 条时不改动任何文件，前端按日期自动显示"数据稍旧"
- 手动触发：仓库 → Actions → *Update Latest Papers* → Run workflow，或 `gh workflow run update-papers.yml -R LEON202304/cssd-sports-scholars`
- 本地运行：`pip install requests beautifulsoup4 lxml && python update_latest_papers.py`

## 本地运行

无需安装任何依赖：将仓库克隆到本地，直接用浏览器打开 `index.html` 即可离线查看完整功能（动态 JSON 数据为本地快照）。

## 版本规范

每次发布以 `v4.6-XX` 递增命名，便于追溯历史；当前版本号见页面页脚标识。

## 协作与发布标准（改代码前必读）

协作、批次、门禁、回滚与统计口径规范见 **[docs/team-operating-standard.md](docs/team-operating-standard.md)**，要点：

- **单写者**：同一时刻只有发布控制者能写 `main`，其他人只提交分支 + 变更说明。
- **一批次一主题一次推送**；落地后 10 分钟内线上核验，未通过立即 `git revert`。
- **门禁**：`node scripts/preflight.mjs --base <URL>`（引用完整性 + 内容哈希 + HTML 预算 ≤200KB + 旧单体零引用 + headless 四视口 / 七路由 / 详情弹窗 / KPI / 封面图），全绿才可推送。
- **CI**：`.github/workflows/render-gate.yml` 在 PR 与 `main` push 上跑同一套门禁（缓存 Playwright Chromium，对本轮 `index.html` 改动做真实浏览器回归）。
- **事实纪律**：报告数字必须标来源，区分「已实测」与「推算」，不把预期写成现状。

## 统计口径（KPI 数字来源）

页面 KPI 采用**部署期统计快照**，避免「运行时数」与「索引基数」长期漂移：

- 快照文件：`data/stats.json`，由 `python3 scripts/dump-runtime-stats.py --base <URL>` 生成，含 `generated_at`、`source`、各计数字段与 `kpi_text`。
- 当前快照（2026-12-25 生成，来源 `http://localhost:8811/index.html`）：学者 6,271 / 机构 595 / 期刊 241（中文 98 + 国际 143）/ 国家社科基金项目 3,056（另有教育部人文社科 108 项单列） / 研究生学科大类 4 / 本科专业 18。
- 口径差异说明：索引基数 6,174 / 571 / 3,056 与运行时值不同，差异来自 97 条教育部 2026 立项补充记录等增量；**对外一律用快照值**，不得混用。
- 数据更新后须重跑生成脚本并单独成批提交，变更说明写清改前/改后数字。

## ⚠️ 学者数据加载链（改动前必读）

**当前架构（2026-12-25 起，引擎已拆分）**，脚本顺序不可随意调整：

1. `scholars-index.js`（1,055,594 B，6,174 条索引）→ 紧随其后的内联脚本把索引规范化为 `window.S`（缺字段补空数组/空串）。
2. `scholars-core.js`（引擎，约 3.5 MB / gzip ≈439 KB）：`go()` 路由与 `renderSc` / `renderDisc` / `renderHats` / `renderInst` / `renderClassify` / `openMod` 等全部渲染函数，以及 NOPSS 项目库、期刊等次级数据集。
3. `scholars-chunk-loader.js`（页面尾部）：按学科分片加载学者详情，按 id 原地补全 `window.S`。

历史教训与约束：

- 旧单体 `sports-scholars-data.b315b05d.js`（7,836,265 B）**同时是数据与视图引擎**，2026-12-24 曾因被当作"纯数据文件"删除导致线上 `go` 缺失、全站导航失效。该文件现**已不被 index.html 引用**，仅作为回滚备份保留一个版本；确认新架构稳定一个版本周期后可删除。
- **不得在未实测的情况下调整上述脚本顺序或删除任一文件**：引擎在加载时即用 `window.S` 初始化筛选器与机构集合，索引必须先于引擎。
- 已知限制：索引记录不含研究方向 `dL`，首页 8 位推荐卡首帧副标题会回落显示职称；学者库与详情页因分片补全而正确。

守卫：`scripts/check-asset-refs.cjs` 检查 HTML 引用的本地文件是否真实存在，且已串入 `scripts/cache-bust.mjs --check`（CI 现有入口），删文件留引用会直接判红。

---

**维护**：体育学人（CSSD）项目组 · 数据纠错与学者信息认领请通过页面底部联系方式提交
