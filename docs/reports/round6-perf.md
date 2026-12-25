# 第六轮性能实测报告：首屏真实性能三阶段对照（stage2 / r3 / 本轮末）

- 日期：2026-12-25（北京时间）
- 对照基线：`dd0f8fa`（阶段二末，index.html 1,173,019 B）、`eee10a2`（第三轮末，183,901 B）、`03397bb`（本轮末，171,764 B）
- 线上：`https://tiyuxueren.com`（EdgeOne 主站，随 main 自动构建）
- 结论一句话：**本轮（及其前两轮）DOM 体积优化把主线程阻塞从"秒级"压到"百毫秒级"，但没有改善 FCP/LCP/CLS；首屏性能的剩余瓶颈已定位为「横幅图 preload 与实际取图不匹配 + 315 KB 阻塞 CSS + KPI 块注入造成的位移」，与节点数无关。**

## 1. 度量方法与口径

| 项 | 取值 |
|---|---|
| 被测页面 | 各阶段静态站点根 `index.html`（本地 `python3 -m http.server`，端口 8831/8832/8853 等，每次现开现关，避免旧进程残留） |
| 浏览器 | `/usr/local/bin/chromium`（无头） |
| Lighthouse | `npx lighthouse@11`，移动端用默认模拟节流（1.6 Mbps / 150 ms RTT / 4× CPU），桌面用默认桌面预设 |
| 采样 | 每阶段 × 每形态 **3 次**，结果取中位数；关键差异另做第二轮 3 次复核（§3 表内 `复核` 列） |
| 分类覆盖率 | CDP `Profiler.startPreciseCoverage`（先 `DOM.enable` 再 `CSS.enable`），统计区间**并集**，分母取文件实际字节 |
| 节流下 LCP/CLS | 自建 `measure/lcpthr.mjs`（412×823、1.6 Mbps、4× CPU、PerformanceObserver 直取 `largest-contentful-paint` / `layout-shift` 条目） |
| 原始数据 | `lh/{stage2,r3,now}-{mobile,desktop}-{1,2,3}.json`（18 份）+ 复核 6 份，汇总脚本 `lh/parse.mjs`、明细 `lh/detail.mjs`、覆盖率 `lh/cov2.mjs`、节流 `measure/lcpthr.mjs` |

局限：本地 localhost 无 EdgeOne 的 CDN/HTTP2 复用与边缘缓存，绝对值会与线上不同；结论只用于**同环境三阶段相对比较**，不作线上分数承诺。

## 2. 三阶段对照（中位数）

### 2.1 桌面（Lighthouse 桌面预设）

| 指标 | 阶段二末 `dd0f8fa` | 第三轮末 `eee10a2` | 本轮末 `03397bb` | 本轮 vs 第三轮末 |
|---|---:|---:|---:|---|
| Performance 分数 | 29 | 18 | **43** | +25 |
| FCP | 1.68 s | 1.14 s | 1.76 s | +0.62 s（变差） |
| LCP | 5.06 s | 6.40 s | 6.93 s | +0.53 s（变差） |
| TBT | 1,251 ms | 919 ms | **73.5 ms** | **−845 ms（−92%）** |
| CLS | 0.180 | 0.565 | 0.570 | +0.005（未改善） |
| JS bootup | 3,256 ms | 3,121 ms | **692 ms** | **−2,429 ms（−78%）** |
| 主线程总工作 | 5,246 ms | 5,398 ms | **2,242 ms** | **−3,156 ms（−58%）** |
| 传输量 | 11,386 KB | 11,484 KB | 11,498 KB | 持平 |

### 2.2 移动（Lighthouse 移动模拟节流）

| 指标 | 阶段二末 | 第三轮末 | 第三轮末（复核） | 本轮末 | 本轮末（复核） |
|---|---:|---:|---:|---:|---:|
| Performance 分数 | 25 | 26 | 26 | 23 | 30 |
| FCP | 8.95 s | 5.44 s | 5.22 s | 6.42 s | 6.43 s |
| LCP | 29.92 s | 34.59 s | 34.62 s | 36.35 s | 36.25 s |
| TBT | 8,932 ms | 9,129 ms | **8,790 ms** | **673.5 ms** | **651 ms** |
| CLS | 0.0047 | 0.0047 | 0.0047 | 0.278 | 0.183 |
| JS bootup | 12,830 ms | 11,872 ms | 12,014 ms | **2,822 ms** | 2,755 ms |
| 主线程总工作 | 18,232 ms | 18,008 ms | 18,182 ms | **7,920 ms** | 7,596 ms |
| 传输量 | 10,803 KB | 10,901 KB | 10,901 KB | 11,233 KB | 11,233 KB |

### 2.3 读数结论

1. **确凿的收益在主线程，不在加载时间。** 桌面 TBT 919→73.5 ms、bootup 3,121→692 ms；移动 TBT 8.8–9.1 s→0.65 s。这是第五轮"`#ovList` / `#at-tools-body` 惰性挂载"（对应三墙节点 5,767→0）的直接效果，第一次被量化。移动端两次独立采样（673.5 / 651 ms）与第三轮末两次（9,129 / 8,790 ms）互不重叠，差异不是噪声。
2. **FCP / LCP 没有任何改善，移动端反而更差（29.9→34.6→36.3 s）。** 说明这两项由"关键渲染路径 + 首屏资源"决定，跟 DOM 节点数、跟惰性挂载无关。第五轮"节点降 58% 但加载耗时未改善"的反直觉结论，本轮得到机制层面的解释（§4）。
3. **CLS 在本轮变差且呈双峰：** 桌面 0.565→0.570 持平，移动 0.0047→0.278（复核 0.183）。移动端基准此前异常地接近 0，本轮出现的位移来自同一个 KPI 注入点（§4.2），属于**被此前偶然的时序掩盖的真实缺陷**，不是本轮改动引入的新缺陷。
4. **传输量三轮基本不变（约 11 MB）。** 说明重量级资源（学者数据分片、CSS 集合）没有任何一轮做过削减，这是移动端 LCP 上不去的结构性原因。

## 3. 首屏 LCP 根因：横幅图 preload 与实际取图不匹配（本轮新发现）

节流实测（`measure/lcpthr.mjs`，412×823 / 1.6 Mbps / 4× CPU）：

```
LCP 候选演进
  t= 5,672 ms  DIV                      size  5,460 px²
  t= 5,836 ms  P                        size 19,632 px²
  t= 8,484 ms  IMG  assets/wechat/wx-20261222-wangjian-story.avif  size 52,657 px²
  t=29,272 ms  SECTION.sp-banner         size 174,276 px²  ← 最终 LCP，url=mountains-800.01e13e1c.webp
```

证据链：

- 首屏 LCP 元素是 `section.sp-banner`，其背景图来自 CSS：
  - `portal.ed3a794b.css:247` → `mountains-1600.2395febe.webp`（101,642 B）
  - `portal.ed3a794b.css:251`（窄屏媒体查询）→ `mountains-800.01e13e1c.webp`（32,190 B）
- `index.html:833` 的预加载**无条件**指向大图：
  `<link rel="preload" as="image" href="mountains-1600.2395febe.webp" type="image/webp" fetchpriority="high">`
- 后果有两个，且叠加：
  1. **移动端预加载的是用不上的 101,642 B 大图**，以 `fetchpriority=high` 抢带宽，真正的 LCP 图（32,190 B）不在预加载列表里；
  2. LCP 图是 **CSS 背景图**，必须等 315 KB 阻塞样式表下载并解析后才被发现，节流下这一步发生在 ~29 s，与实测 LCP 时间吻合。
- 桌面无节流时 LCP 元素同一块（`section.sp-banner`，732 ms 达 518,400 px²），说明该结论与形态无关，只是节流把差距放大。

**这是本轮唯一"改一行、收益最直接"的候选**（§6 C1）。

## 4. CLS 根因：KPI 注入（`#sp-metrics`）

无节流实测 CLS 合计 **0.835**，位移源：

| 位移源 | 分值 | 时点 |
|---|---:|---|
| `#sp-metrics`（KPI 六格块注入/撑高） | **0.591** | t≈1,132 ms |
| `#wechat-follow` | 0.152 | 加载期 |
| `#bootSplash`（启动卡片隐藏） | 0.087 | 加载期 |

节流实测同样命中该块：`t=29,991 ms`，`v=0.1482`，sources 首位 `DIV#sp-metrics.sp-metrics`。即**静态 HTML 里没有给 KPI 块预留高度**，等数据与模板就位时整块插入把下方内容整体推下去。第六轮 P1 把该块模板从 `<b>+<small>` 合并为单节点（DOM −12），结构上更干净，但**没有预留高度，位移问题原样保留**。

## 5. CSS / JS 资源与浪费（本轮实测）

### 5.1 阻塞样式（HTML 中 `rel=stylesheet` 且 `media=all`）

| 项 | 实测 |
|---|---|
| 阻塞样式表 | **24 个 / 314.9 KB** |
| `portal.polish.css` | 164.9 KB（52%） |
| `portal.premium.dff1431e.css` | 71.7 KB（23%） |
| `portal.ed3a794b.css` | 60.2 KB（19%） |
| 其余 21 个合计 | 18.1 KB |
| 延迟样式（`media=print` 后置） | 19 个，均为体积极小的 `seg-*` |
| `@font-face` | **0 条**（全站无自托管/外链字体）→ 字体阻塞不适用 |

Lighthouse `render-blocking-resources`（移动模拟）实际浪费：`portal.polish.css` 4,354 ms、`portal.premium` 2,704 ms、`portal.ed3a794b.css` 2,104 ms、`home-thinktanks` 454 ms。

未用规则（`unused-css-rules`，合计 **488 KiB**）：`assets/css/seg-core-02` 65.1%（132.7 KB）、`portal.polish.css` 57.0%（96.2 KB）、`assets/css/light-auto` 57.9%（36.3 KB）、`portal.premium` 45.5%（33.4 KB）。

> 口径更正：此前流传的"24 个阻塞 CSS 共 909 KB"是把全部样式引用（含后置/重复引用）合并计数的结果，本轮以 HTML 中 `media=all` 的 `rel=stylesheet` 逐一实测为 **314.9 KB**，本报告及后续一律采用后者。

### 5.2 脚本

| 项 | 实测 |
|---|---|
| 首屏同步脚本 | **47 个 / 3,649.5 KB**（HTML 内无 `defer/async/module` 的 `src` 脚本，按磁盘字节求和） |
| load+6 s 内实际执行的脚本文件 | **90 个 / 12,653 KB** |
| 其中被实际执行/遍历的代码字节 | **7,036 KB（56%）** |
| 未用 JS（Lighthouse `unused-javascript`） | **266 KiB**：`scholars-core.js` 10.9%（189.6 KB）、`enhanced-scholars.js` 35%/47.6 KB、`sports-univ-catalog` 42.9%/35.1 KB |

3,649.5 KB 同步脚本在 4× CPU 节流下要全量解析执行才能到 `load`——这正是移动端 FCP 6.4 s、`load` 在 30 s 内跑不完（`page.goto(waitUntil:'load')` 首次 30 s 超时）的直接原因，也解释了移动端 LCP 被推到 29 s+：主线程在长任务里，绘制排不上。

## 6. 下一轮三个候选（预估，未实施）

| # | 候选 | 具体动作 | 预估收益 | 风险 | 验收口径 |
|---|---|---|---|---|---|
| C1 | **横幅图预加载与媒体查询对齐** | `index.html:833` 改为带 `media` 条件的预加载（或 `imagesrcset/imagesizes`，窄屏预加载 `mountains-800`），并把 LCP 图从 CSS 背景改为 `<img>` 或对 `.sp-banner` 的两种取图都预加载 | 移动端 LCP 从 ~29–36 s 级降到 FCP 附近（目标 ≤ 8 s）；桌面 LCP 6.93 s 有望降到 2 s 内。**属估算，须实测确认** | 极低（1–3 行，纯 head） | 四视口像素差 0；节流 LCP 时间前进到 FCP 之后 ≤1 s |
| C2 | **关键 CSS 内联 + 非关键异步化** | 阻塞 314.9 KB 拆为「首屏关键（目标 ≤60 KB，内联）」+「其余异步（`media=print` onload 切换）」，先从 `portal.polish.css`（164.9 KB、57% 未用）下手 | 回收 Lighthouse 报的 ~9.6 s wastedMs 的大部分；FCP 有望从 6.4 s 进入 3 s 内。**属估算** | 中：需回归暗色模式与 FOUC 保护（`seg-foucguard-01` 已有规则）、四视口 × 七路由像素门禁 | preflight 5/5 + 像素差 0 + 阻塞 CSS ≤ 60 KB |
| C3 | **首屏 JS 按路由懒加载** | 把 `v46-51-aitools`（648 KB）、`v46-46-overseas`（320 KB）等非首屏视图脚本改为路由级动态加载 | 同步脚本从 3,649.5 KB 下压；TBT/bootup 在 73.5 ms / 692 ms 基础上再降；移动端 `load` 提前。**属估算** | 中高：牵动 P2 惰性注入的兼容路径与 noscript 兜底，需回归键盘五路径与禁 JS 面板 | 元素节点不回升、筛选等价、禁 JS 可用、深链可用 |

明确不做：**DOM 节点数继续下压**。本轮 P3 试点已验证「壳子收敛」单视图净 gzip +264 B（详见 `round6-report.md` §3），且 FCP/LCP/CLS 三项对节点数三层都不敏感——第七轮若仍以节点数为目标，属于无效方向。

## 7. 结论

- 第三轮到本轮的三次优化，把「脚本执行/主线程」这条线解决了（TBT −92%，bootup −78%），这是可交付、可回滚的真实收益；
- 「首屏可见时间」这条线一条没动，且已被精确定位到三个可修的点（横幅图预加载不匹配、315 KB 阻塞 CSS、KPI 未预留高度），三条都是小改动、可像素级验收；
- 结论对用户侧的表述建议只用 TBT/bootup 与具体秒数，**不要再用"加载耗时下降"作为本轮收益口径**（第五轮已证伪，本报告再次证实 FCP/LCP 未改善）。
