# 阶段二实施与验收报告（2026-12-25）

> 口径纪律：本报告数字均标注来源。「已实测」= 本地/线上实测命令输出；「推算」= 给出算法。
> 发布方式遵循 `docs/team-operating-standard.md`：一批次一主题，合并前跑 `node scripts/preflight.mjs`。

## 一、机制落地（本阶段首要交付）

| 交付物 | 内容 | 状态 |
|---|---|---|
| `docs/team-operating-standard.md` | 单写者、批次纪律、上线门禁、回滚、角色分工、事实纪律、统计口径、批次卡模板 | 已推送 `fc83242` |
| `scripts/preflight.mjs` + `scripts/preflight_render.py` | 一键门禁：引用完整性 + 内容哈希 + headless 四视口/七路由/详情弹窗/KPI/学者卡/封面图 | 已推送 `fc83242`，本地与线上均实测可跑 |
| `scripts/check-asset-refs.cjs` | 悬空引用检查（删文件留引用即失败） | `9fff548` 引入；`0d9cb8d` 串入 `cache-bust.mjs --check` |
| CI 生效方式 | 现有 workflow 已跑 `cache-bust --check`，故引用检查即时生效；需网页端补的 yaml 片段见 `docs/ci-patch.md` | 已生效（实测移走引擎文件 → exit 1） |
| `scripts/dump-runtime-stats.py` + `data/stats.json` | 部署期统计快照（generated_at/source/method/counts/kpi_text） | 已推送 `0d9cb8d` |

## 二、技术批次与实测对照

| 指标 | 改前 | 改后 | 来源 |
|---|---:|---:|---|
| index.html raw 字节 | 1,226,441 | 1,173,019 | `wc -c`（改前=123a535，改后=HEAD） |
| index.html gzip 字节 | 280,398 | 270,934（瘦身批次实测；boot 批次新增约 +2KB 量级） | html-budget 批次报告、`gzip -c` |
| index.html 行数 | 19,065 | 17,953 → 之后 boot 批次 +32 行 | `wc -l` |
| 首页 DOM 节点 | 14,321 | 14,338 | Playwright `getElementsByTagName('*').length`（本地，静态服务） |
| 首屏 JS 传输（未压缩） | 9,075,699 B | 5,223,695 B | `performance.getEntriesByType('resource')` encodedBodySize 求和（本地 8829 vs 8811） |
| 首屏 JS（gzip，拆分前后，引擎包口径） | 7,987,655 B / gzip 860,412 B | 3,727,809 B / gzip 481,583 B（−53.3% / −44.0%） | engine-core 批次报告 |
| 图片总传输 | 1,584,289 B | 790,321 B（−50.1%） | perf/images-webp 批次报告（Playwright response 统计） |
| 首屏前 6 图传输 | 548,213 B（复测 568,938 B） | 299,067 B（<300KB 达标） | 同上（口径：前 6 张 image 响应之和；首屏可视区本身无 `<img>`，公众号板块在首屏之下） |
| FCP（本地 1280×900，冷缓存单次） | 208 ms | 180 ms | Playwright `first-contentful-paint` |
| 可索引 URL 数 | 8 个 HTML / 2 条 sitemap | 48 个 HTML / 42 条 sitemap（20 学者 + 20 机构 + core 2） | SEO 批次实测（`ls`/sitemap 计数） |
| pageerror | 0 | 0 | `preflight_render.py`（四视口） |
| 四视口横向溢出（320/375/768/1280） | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 同上 |
| 无 JS 可见文本字符数 | 16（仅遮罩） | 1,713；h1 可见、6 个导航链接 | boot-visible 批次报告 + 本地复测 |

## 三、逐批次结论

1. **图片预算（`perf/images-webp`）**：19 张封面派生 AVIF q60 + WebP q80，`<picture>` 双源 + JPG 兜底；mountains 出 1600/800 两档（媒体查询切换）。首屏前 6 图 299KB，达标；CLS 0.0067→0.0196 无实质回归。
2. **HTML 瘦身（`perf/html-budget`）**：删除 452 条经七路由 + 弹窗遍历后仍未命中的内联规则（约 57KB / −1,112 行），命中选择器总数不变（2,185），七路由 DOM 与弹窗均未受影响。**<200KB 未达成**：改后 raw 1.14MB / gzip 264.6KB，构成中内联脚本 456KB（39%）、内联样式 551KB（47%）为不可删主体。42 组 live 重复规则保守保留。
3. **白屏与抓取兜底（`fix/boot-visible`）**：拆除 `html:not(.cssd-boot-ready)` 全局隐藏，splash 缩为 246×158 卡片且隐藏后无残留交互；新增静态入口条与 `<noscript>`；无 JS 下可读文本 1,713 字符、h1 与 6 个导航可见。
4. **引擎拆分（`refactor/engine-core`）**：抽出 `scholars-core.js`（承载 go 与全部 render*），index.html 改走「索引 → 规范化 window.S → core → 分片补全」；新旧双路径对拍：30 位随机学者详情 0 差异、六视图 SAME、KPI/省份计数一致（home 有 1 处已知残留）。
5. **SEO（`feat/seo-pages`）**：20 学者页 + 20 机构页、sitemap 拆 index、BreadcrumbList + Person/Organization、robots 指向 index；40 页 title 唯一、JSON-LD 可解析、HTTP 200。
6. **CI 与统计口径**：见 §一。

## 四、未达标与已知残留

| 项 | 状态 | 原因 / 下一步 |
|---|---|---|
| 首页 HTML <200KB | **未达标**（raw 1.17MB / gzip 264.6KB） | 内联脚本 456KB 未外置、内联样式 551KB 为 SPA 常驻视图样式；需「内联 JS 外置为 hash 文件 + 按路由拆 CSS」两个独立批次 |
| 关键 CSS <40KB | 窄口径达标（11,467B / 82 条），宽口径未达标（204,554B / 1,419 条） | 宽口径含 SPA 隐藏视图规则，需按路由拆分后才可能收敛 |
| 首屏图片 <300KB | 达标（299,067B，前 6 图口径） | 若改为「可视区图片」口径则为 0，因首屏无 img |
| DOM <3000 | **未达标**（首页 14,338） | 首页本身渲染 8 卡 + 项目面板 + 日历条等，需结构级重构，非本轮范围 |
| 首页 8 位推荐卡副标题 | 已知残留：首帧显示职称而非研究方向 | 索引记录不含 `dL`；修复路径：索引补 `dL` 字段（约 +200KB）或预取推荐学者分片后重渲染 |
| 42 组 live 重复样式 | 保留未删 | 跨块重申承担级联兜底，机械去重有风险；需上下文感知解析器 |
| AVIF 兼容 | 仅 Chromium 实测可解码 | Safari 16+/Firefox 93+ 支持；JPG 兜底始终存在 |
| 单文件数据包 | `sports-scholars-data.b315b05d.js` 仍留在仓库但已 0 引用 | 作为回滚备份保留一个版本周期 |
| 引擎拆分的线上部署 | **已生效并验收**：`dd0f8fa` 于 01:43 部署完成（`scholars-core.js` HTTP 200，线上 index 哈希=HEAD），线上 preflight 四视口/七路由/弹窗/KPI 全绿，省份筛选抽检正确（湖北→华中师范大学、广东→华南师范大学） | 部署时延约 28 分钟（远高于既往 3–8 分钟），需在 EdgeOne 控制台确认构建耗时原因 |

## 五、需要拍板的事

1. **是否继续压缩 HTML**：要压到 200KB 以下必须外置内联 JS（涉及大量 `cssd-v46-*` 补丁脚本），风险中等、收益是首字节与缓存粒度改善；建议作为下一批次单独做。
2. **索引是否补 `dL`**：+200KB 索引换首页 8 卡副标题正确，或改为预取推荐学者分片（增加首屏请求）。二选一。
3. **旧单体何时删除**：建议新架构稳定一个版本周期（约 2 周）后删除，届时 `check-asset-refs` 会保护引用一致性。
4. **CI 渲染门禁是否上**：需要 Playwright + Chromium，构建时间 +90s；片段已在 `docs/ci-patch.md`。
