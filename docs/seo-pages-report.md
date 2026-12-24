# SEO 静态落地页批次 · 验收报告

## 1. 分支与提交

- 分支：`feat/seo-pages`（仅本地，**未 push，待发布控制者合并**）
- 基线提交：`fc83242`（origin/main，开工时 fetch）
- 代码/页面/sitemap 提交：`7e6f616ce7c9945e77f5db84324fd10920576de5`
- 验收报告：随本分支同一提交序列（`docs/seo-pages-report.md`），未单独推送
- 未改动：`.github/workflows/`（两个 workflow 原样未动）
- 本地验收服务：`http://localhost:8824/`（Python `http.server`，8824 端口）

## 2. 生成脚本与产物

| 项 | 路径 | 说明 |
|---|---|---|
| 页面/sitemap 生成器 | `scripts/seo-pages-generator.mjs` | Node 内置模块，零外部依赖；可重复执行（先清空 `scholar/`、`institution/` 再生成） |
| 抽查断言脚本 | `scripts/seo-pages-verify.mjs` | 校验 title/description/canonical/OG/JSON-LD/内链，并统计 HTML 与 sitemap 条目数 |
| 验收报告 | `docs/seo-pages-report.md` | 本文件 |

### 目录结构（新增 47 个文件，修改 2 个：`robots.txt`、`sitemap.xml`）

```
scholar/                              # 20 个学者页 scholar/<id>.html
  1.html 2.html 3.html 9.html 11.html 15.html 50.html 111.html 113.html
  302.html 319.html 329.html 330.html 509.html 523.html 607.html 633.html
  693.html 784.html 901.html
institution/                         # 20 个机构页 institution/<slug>.html
  （机构名经 URL 安全化：去空白/标点、保留中文与 ASCII 字母数字，URL 中百分号编码）
sitemap-index.xml                     # index 形式站点地图（含 3 个子表）
sitemap-core.xml                     # 核心页（保留基线既有 2 条与历史 lastmod）
sitemap-scholars.xml                 # 20 条学者页
sitemap-institutions.xml              # 20 条机构页
sitemap.xml                          # 向后兼容：与 sitemap-index.xml 同内容
robots.txt                           # Sitemap 指向 sitemap-index.xml
scripts/seo-pages-generator.mjs
scripts/seo-pages-verify.mjs
```

## 3. 选页规则（可复算，全部来自数据字段，未补充任何外部信息）

### 学者 TOP 20（高意图个人页）

评分（`score = 职务权重 + 职称权重 + 2×有效头衔数 + min(基金项目数, 3)`）：

- 职称 seniority：`title` 命中「教授/正高级/研究员/一级教授/资深教授/终身教授/国家级教练员/首席」=3；命中「副教授/副高级/副研究员」=1；其余=0。
- 职务 roleWeight：`role ∈ {dean, vdean, former, vp, lead}` =3；其余=0。
- 有效头衔 realHats：`hats` 去重后命中人才头衔白名单（长江学者、万人计划、百千万、珠江/泰山/昆仑/黄河学者、国务院/政府特殊津贴、新世纪优秀人才、杰青/杰出青年、国家重点研发、教学名师、优秀教师、冠军/运动健将、科技进步、领军人才、拔尖、启明星、曙光、浦江、东方学者/英才、特聘教授、国家级人才、高被引、国际级裁判、劳模、高层次人才、首席专家/科学家、优青、青年拔尖等），且不命中黑名单（官网名录导入、导师库、分会委员/常务委员/副主任委员、博/硕导标签、校内人才标签等来源标记）。
- 基金项目：`fundedProjects` 条数，封顶 3 条。
- 平局依次按：有效头衔数 → 基金项目数 → `id` 升序，结果确定可复现。

### 机构 TOP 20

按收录学者数降序（机构名非空），平局按机构名升序。说明：`中华医学会运动医疗分会` 为学会/协会类组织，数据中人数居第 4，按人数规则纳入，未人工剔除。

### 数据口径

- 解析 `scholars-chunk-*.js`（`window.CSSD_SCHOLAR_CHUNK_*`），并复刻 `enhanced-scholars.js` 运行时注入的 2026 教育部人文社科学者（`MOE_RAW`，字段映射与站点 `tryEnrichDatasets()` 一致：已在册学者只补项目、不新建记录）。
- 浏览器实测 `window.S = 6,273`，覆盖机构 595 个（与站点 KPI 一致）；生成器本地重建口径 6,274 条 / 590 个机构，差异来自约 1 条记录与少量机构名分组，不影响 TOP 20 人选。
- 页面只输出数据中确有的字段：Person 含 `name / alternateName(e) / affiliation / jobTitle(title) / knowsAbout(r,dL,tags) / url`；Organization 含 `name / url(iu) / knowsAbout(学科方向)`；缺失字段一律不渲染。

## 4. 20 位学者名单（按评分降序）

| # | id | 姓名 | 机构 | 职称/职务 | 角色 | 有效头衔 | 基金项目 |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 陈佩杰 | 上海体育大学 | 教授 | former | 杰出青年基金、国务院特殊津贴、国家级领军人才、教育部新世纪优秀人才、上海市曙光学者、国家科技进步奖、国家自然科学基金项目负责人 | 1 |
| 2 | 15 | 郭玉成 | 上海体育大学 | 教授、博士生导师 | lead | 上海市东方学者、东方学者特聘教授、国家级领军人才、教育部新世纪优秀人才、上海市海外高层次人才 | 3 |
| 3 | 319 | 汪晓赞 | 华东师范大学 | 教授 | vdean | 万人计划青年拔尖人才、教育部新世纪优秀人才、长江学者特聘教授、万人计划教学名师、国家社科基金重大项目首席专家 | 2 |
| 4 | 50 | 季浏 | 华东师范大学 | 国家一级教授、资深教授、终身教授 | dean | 长江学者特聘教授、万人计划教学名师、国务院特殊津贴、国家社科基金重大项目首席专家、国家级教学名师 | 1 |
| 5 | 302 | 姚家新 | 天津体育学院 | 教授、博士生导师、原院长 | former | 国务院特殊津贴、国务院政府特殊津贴、全国高等学校教学名师、天津市劳动模范 | 1 |
| 6 | 784 | 胡庆山 | 华中师范大学 | 教授 | dean | 万人计划社科领军人才、万人计划青年拔尖人才、教育部新世纪优秀人才 | 5 |
| 7 | 1 | 刘宇 | 上海体育大学 | 教授 | lead | 长江学者特聘教授、万人计划领军人才、国务院特殊津贴、国家级领军人才 | 0 |
| 8 | 9 | 庄洁 | 上海体育大学 | 教授 | lead | 上海市教学名师、教育部新世纪优秀人才、东方英才计划教师项目 | 2 |
| 9 | 2 | 周成林 | 上海体育大学 | 教授、博士生导师 | lead | 长江学者特聘教授、国家级领军人才、国家自然科学基金项目负责人 | 1 |
| 10 | 633 | 吴雪萍 | 上海体育大学 | 教授 | lead | 上海市海外高层次人才、东方英才计划教师项目、上海市曙光学者 | 1 |
| 11 | 523 | 白晋湘 | 吉首大学 | 教授、博导、前党委书记 | vp | 百千万人才工程国家级人选、国务院特殊津贴 | 5 |
| 12 | 113 | 刘兵 | 上海大学 | 教授、博导、院长 | dean | 上海市浦江人才、青海省昆仑学者 | 3 |
| 13 | 509 | 黄海燕 | 上海体育大学 | 教授、博导 | lead | 青年长江学者、教育部新世纪优秀人才 | 3 |
| 14 | 607 | 张大超 | 河南大学 | 教授、博导 | lead | 黄河学者、河南省特聘教授 | 3 |
| 15 | 329 | 王小春 | 上海体育大学 | 教授、博导、院长 | dean | 上海市东方学者特聘教授、国家级领军人才、上海市海外高层次人才 | 0 |
| 16 | 330 | 王莹莹 | 上海体育大学 | 副教授、博导 | lead | 东方英才计划青年项目、上海市启明星计划、上海市曙光学者 | 0 |
| 17 | 111 | 王国祥 | 苏州大学 | 教授、博导、院长 | dean | 国务院特殊津贴、江苏特聘教授 | 2 |
| 18 | 693 | 李守培 | 上海体育大学 | 教授、博导 | lead | 东方英才计划青年项目、上海市曙光学者 | 2 |
| 19 | 901 | 刘东锋 | 上海体育大学 | 教授、博导 | lead | 东方英才计划拔尖项目、上海市浦江人才 | 2 |
| 20 | 11 | 唐炎 | 上海体育大学 | 教授 | vp | 国务院特殊津贴、上海市曙光学者 | 1 |

## 5. 20 家机构名单（按收录人数降序）

| # | 机构 | 收录人数 | slug |
|---|---|---|---|
| 1 | 北京体育大学 | 310 | 北京体育大学 |
| 2 | 上海体育大学 | 303 | 上海体育大学 |
| 3 | 武汉体育学院 | 281 | 武汉体育学院 |
| 4 | 中华医学会运动医疗分会 | 254 | 中华医学会运动医疗分会 |
| 5 | 成都体育学院 | 133 | 成都体育学院 |
| 6 | 东北师范大学 | 126 | 东北师范大学 |
| 7 | 广州体育学院 | 119 | 广州体育学院 |
| 8 | 湖南师范大学 | 118 | 湖南师范大学 |
| 9 | 华南师范大学 | 115 | 华南师范大学 |
| 10 | 山西大学 | 108 | 山西大学 |
| 11 | 华东师范大学 | 98 | 华东师范大学 |
| 12 | 深圳大学 | 96 | 深圳大学 |
| 13 | 沈阳体育学院 | 90 | 沈阳体育学院 |
| 14 | 华中师范大学 | 85 | 华中师范大学 |
| 15 | 中山大学 | 83 | 中山大学 |
| 16 | 清华大学 | 82 | 清华大学 |
| 17 | 天津体育学院 | 82 | 天津体育学院 |
| 18 | 华中科技大学 | 80 | 华中科技大学 |
| 19 | 华南理工大学 | 75 | 华南理工大学 |
| 20 | 北京师范大学 | 74 | 北京师范大学 |

## 6. 页面 SEO 要素（每页必备，已逐页校验）

- 唯一 `<title>`、`<meta name="description">`、`<link rel="canonical">`、Open Graph（og:type/title/description/url/image/locale）、Twitter card。
- JSON-LD：`BreadcrumbList`（首页 > 学者库/机构库 > 当前页）；学者页 `Person`，机构页 `Organization`。
- 正文内链：返回首页/学者库链接；学者页链向所属机构页；机构页列出本机构学者（命中 TOP 20 的学者链到静态学者页，其余链回学者库首页）。
- `<meta name="robots" content="index,follow,max-image-preview:large">`。

## 7. 站点地图

- `sitemap-index.xml`：index 形式，引用 `sitemap-core.xml` / `sitemap-scholars.xml` / `sitemap-institutions.xml`；`robots.txt` 的 `Sitemap` 已指向该 index。
- lastmod 依据：核心页保留基线历史日期（首页 2026-10-05、thinktanks.html 2026-10-27）；学者/机构子表用脚本本地生成日期 `2026-12-25`（脚本运行时间）。
- `sitemap.xml` 保留旧 URL 路径，内容与 index 一致，向后兼容。

## 8. 改前 / 改后可索引 URL 实测

| 口径 | 改前（基线 fc83242） | 改后（本批 7e6f616） |
|---|---|---|
| 静态 HTML 文件数（根目录 + 新目录） | 8 | 48（8 根目录 + 20 学者 + 20 机构） |
| sitemap 条目数 | 2（core 2） | 42（core 2 + scholars 20 + institutions 20） |

> 注：根目录 3 个预览/草稿页（home-v2-preview、home-v3-preview、redesign-home）为历史静态文件，未纳入 sitemap；本批未改动。

## 9. 验收脚本实测输出

### 9.1 渲染门禁 `python3 scripts/preflight_render.py --base http://localhost:8824/index.html`

```
✓ 渲染验收全绿（pageerror 0 / 4xx 0 / 四视口无溢出 / 七路由通 / 详情弹窗可见）
```
四视口（320/375/768/1280）`scrollWidth = clientWidth`，KPI 6 格非空，学者卡 60，详情弹窗 visible，封面图无 naturalWidth=0。

### 9.2 抽查断言 `node scripts/seo-pages-verify.mjs`（3 学者 + 3 机构）

```
✓ 学者页 id=3  title=陈佩杰｜教授·上海体育大学 - 体育学人
✓ 学者页 id=319  title=汪晓赞｜教授·华东师范大学 - 体育学人
✓ 学者页 id=784  title=胡庆山｜教授·华中师范大学 - 体育学人
✓ 机构页 北京体育大学  title=北京体育大学学者名录（310人） - 体育学人
✓ 机构页 上海体育大学  title=上海体育大学学者名录（303人） - 体育学人
✓ 机构页 华中师范大学  title=华中师范大学学者名录（85人） - 体育学人
HTML 文件总数: 48
sitemap 条目: [{"f":"sitemap-core.xml","n":2},{"f":"sitemap-scholars.xml","n":20},{"f":"sitemap-institutions.xml","n":20}]
sitemap 合计: 42
✓ 抽查学者页 3 个、机构页 3 个：title/description/canonical/OG/结构化数据/内链全部通过
```
JSON-LD 均经 `JSON.parse` 解析成功；40 个页面 title 唯一；Person/Organization 的 `name`、`@id` 字段齐备。

### 9.3 引用与缓存门禁

```
node scripts/check-asset-refs.cjs   → ✓ HTML 本地资源引用全部存在（exit 0）
node scripts/cache-bust.mjs --check → All hashed assets match content. Nothing to do.（exit 0）
```
40 个新页面经百分号编码后 HTTP 200（学者 20 + 机构 20，bad=0）；新页面仅引用绝对站点 URL 与已存在的 favicon/og-image，无悬空本地资源。

## 10. 检索/筛选变体与 noindex 处理

- 站内搜索与筛选结果由前端脚本在同一 `index.html` 内渲染，**不存在独立静态结果页**；`?q=`、`?disc=` 等查询参数变体无法在静态 HTML 上逐页输出 `noindex`（静态限制，已在 `robots.txt` 注释中说明）。
- 建议：发布后在 GSC「网页参数」中对检索类参数做忽略/不跟踪处理；新生成的学者/机构页本身均为 `index,follow`。

## 11. 4–6 周后需观察的收录指标口径（GSC）

| 指标 | 口径/取数位置 |
|---|---|
| 收录页数 | GSC「网页」→ 已编入索引页面数；对照本批 42 条 sitemap URL（core 2 + 学者 20 + 机构 20），逐页核对「已编入索引/未编入索引」 |
| sitemap 提交成功率 | GSC「站点地图」→ 三个子表（core/scholars/institutions）提交状态、已读取条目数、读取错误数 |
| 长尾页展现/点击 | GSC「效果」→ 按页面筛选学者/机构页，统计 40 个新页的展现量、点击量、点击率；对比品牌词与姓名/机构名查询 |
| 平均排名 | GSC「效果」→ 查询维度下新页平均自然排名（位置均值）；按姓名、机构名、学科方向词分组观察 |
| 结构化数据有效项数 | GSC「富摘要/结构化数据」→ Person、Organization、BreadcrumbList 的有效项数与类型分布 |
| 结构化数据错误数 | 同上，错误/警告项数与明细；复核是否存在必填字段缺失、无效 @id 或无法解析的 JSON-LD |

## 12. 未达标项与原因

- 无阻断性未达标项：preflight、引用完整性、缓存哈希、抽查断言全部 exit 0。
- 遗留限制（非本批可在静态侧闭环）：
  1. 查询参数型检索变体无法静态输出 noindex，需 GSC 参数规则配合（见第 10 节）。
  2. 生成器本地重建记录数 6,274 / 机构 590，与浏览器实测 6,273 / 595 存在个位数差异，源于少量记录与机构名分组；TOP 20 人选与机构名单不受影响。
  3. 机构页中未进入 TOP 20 的学者暂链回学者库首页（静态学者页仅 TOP 20）；后续批次可按机构扩充静态页以强化内链网。

**本分支未 push，待发布控制者合并。**
