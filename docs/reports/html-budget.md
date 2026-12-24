# HTML 瘦身与死样式清理报告

> 批次：HTML 瘦身与死样式清理（perf/html-budget）。本报告所有数字均为本环境实测，未做估算填充。

## 一、总体结论

- 分支：`perf/html-budget`；基线：`origin/main` `fc83242`（docs(process): 落地团队协作与发布标准 + 一键门禁脚本）；样式清理提交：`0dbed6b`。
- index.html：**1,226,441 → 1,169,216 字节**（净减 57,225 字节，4.7%）；gzip：280,398 → 270,934 字节；行数：19,065 → 17,953。
- 共删除 **452 条**七路由 + 详情弹窗全部访问后仍未命中的内联 CSS 规则；全会话去重命中选择器前后均为 **2185** 条，复测**丢失命中 0 条、新增命中 0 条**。live 跨块重复规则（42 组 / 59 处）本轮保留未删，见 5.3。
- 门禁：`preflight_render` 全绿；`check-asset-refs` exit 0；`cache-bust.mjs --check` exit 0。
- 行业目标 <200KB：**未达成**（raw 1.14 MB；gzip 264.6 KB，仍 >200KB）。关键 CSS（可见元素窄口径）11.5 KB，**<40KB 达标**；宽口径（home 全 DOM 命中规则）204.5 KB，超目标。

## 二、测量环境与口径

- 本地服务：任务指定 8823 端口已被并行批次占用（其进程服务另一 worktree 的 assets 目录），本批次改用 **8826** 端口，验收脚本经 `--base http://localhost:8826/index.html` 传入；未改动任何端口相关配置。
- 运行栈：Playwright（Node）+ Chromium，`executable_path=/usr/local/bin/chromium`，`--no-sandbox`；视口 1280×900。
- 命中口径：依次 `go('scholars'|'institutions'|'projects'|'journals'|'classify'|'hats'|'home')`，再回到 scholars 点击首卡打开详情弹窗 `#ov`；在 CSSOM 内遍历全部规则，`document.querySelectorAll(selector)` 非空即记入命中集合（跨路由、跨弹窗累积）。环境未保证外网安装能力，未使用 `purgecss`，采用 Playwright 实测口径。
- 保守保留规则（不列为候选删除）：`@media/@supports` 容器、`:hover/:focus/:active/:visited/:checked/:disabled/:root/:not/:where/:has/首末子伪类/伪元素` 等状态选择器、`.cssd-dark/.cssd-light` 主题作用域、选择器类名/ID 出现在 HTML 或根目录全部 JS 模板令牌中、规则体定义 CSS 变量、自定义元素标签选择器。
- 口径限制：SPA 七个视图常驻 DOM，“DOM 节点数”为当前整棵文档树节点数；未触发的下拉/弹层等事件态未纳入命中集合，相关规则已按上条保守保留。

## 三、改前 / 改后对照表

| 指标 | 改前 | 改后 | 差值 |
|---|---:|---:|---:|
| index.html 字节数（raw） | 1,226,441 | 1,169,216 | -57,225 |
| index.html gzip 字节 | 280,398 | 270,934 | -9,464 |
| HTML 行数 | 19,065 | 17,953 | -1,112 |
| 内联 `<style>` 块数 | 71 | 71 | 0 |
| 内联样式字节（块内文本） | 608,685 | 551,460 | -57,225 |
| 内联 `<script>` 块数（外链除外） | 47 | 47 | 0 |
| 内联脚本字节（块内文本，本轮未改动） | 455,957 | 455,957 | 0 |
| 首屏 home 视图 DOM 节点数（document.getElementsByTagName('*').length） | 14,328 | 14,328 | 0 |
| 内联 CSS 规则数（解析，含容器内规则） | 4,032 | 3,580 | -452 |
| 全会话去重命中选择器 | 2185 | 2185 | 0 |
| 关键 CSS：可见元素窄口径（规则字节 / 规则数） | 11,467 / 82 | 11,467 / 82 | 0 |
| 关键 CSS：home 全 DOM 宽口径（规则字节 / 规则数） | 204,554 / 1,419 | 未变（live 规则未动） | — |

## 四、七条路由明细（DOM 节点数 / 命中选择器 / CSSOM 规则总数）

| 路由 | DOM 前 | DOM 后 | 命中选择器 前 | 后 | CSSOM 规则总数 前 | 后 |
|---|---:|---:|---:|---:|---:|---:|
| scholars | 15,030 | 15,022 | 2,702 | 2,701 | 5,990 | 5,496 |
| institutions | 27,837 | 27,837 | 2,764 | 2,764 | 5,990 | 5,496 |
| projects | 28,751 | 28,751 | 2,798 | 2,798 | 5,990 | 5,496 |
| journals | 32,728 | 32,728 | 2,941 | 2,941 | 5,990 | 5,496 |
| classify | 42,600 | 42,600 | 2,952 | 2,952 | 5,990 | 5,496 |
| hats | 44,244 | 44,244 | 2,965 | 2,965 | 5,990 | 5,496 |
| home | 44,044 | 44,044 | 2,856 | 2,856 | 5,990 | 5,496 |
| 详情弹窗 `#ov` | — | — | 2114 | 2114 | 弹窗状态：visible | |

## 五、候选删除选择器清单与命中对比

- 候选规则共 **452** 条，合计 **57,225** 字节（含规则后换行；块内文本口径见上表）。
- 命中对比：每条候选规则**改前命中 0、删除后命中 0**；删除后复测命中集合与改前完全一致（2,185 条，差集为空）。

### 5.3 live 重复规则保留说明

- 另识别出 **42 组**选择器与规则体归一化后完全相同的 live 重复规则（**59 处**实例，约 6.9 KB），分布在同一补丁块内重复书写与跨补丁块重申。
- 本轮**未删除**这些 live 重复：一是规则体虽归一化相同，但跨块重申承担级联兜底作用，删除早期重复需确认最终层叠结果；二是现有正则解析对 `@media` 嵌套与引号/url() 内花括号的规则边界识别不稳，机械去重有破坏样式的风险。该类去重建议后续在花括号感知、媒体查询上下文感知的解析器下单独处理。

### 5.1 按样式块汇总

| 样式块 id | 删除规则数 | 删除字节 | 块内样式字节 前 → 后 |
|---|---:|---:|---:|
| `(无 id 内联块)` | 330 | 43,766 | 242,209 → 198,113 |
| `(无 id 内联块)` | 31 | 3,299 | 7,266 → 3,936 |
| `nopssProjectStyle` | 18 | 2,461 | 15,946 → 13,467 |
| `cssd-v46-42-home-dedupe-theme` | 12 | 1,136 | 4,175 → 3,027 |
| `cssd-v46-54-typography-elegance` | 12 | 579 | 5,641 → 5,050 |
| `cssd-v46-53-visual-enhancement` | 11 | 891 | 5,710 → 4,808 |
| `cssd-v46-40-dark-polish-theme` | 8 | 757 | 13,003 → 12,238 |
| `cssd-v46-57-font-contrast-fixes` | 6 | 870 | 10,093 → 9,217 |
| `cssd-v46-87-site-nav` | 6 | 848 | 1,561 → 707 |
| `cssd-v46-87-symmetric` | 5 | 559 | 1,346 → 782 |
| `cssd-v46-80-final-style` | 4 | 231 | 14,743 → 14,508 |
| `(无 id 内联块)` | 2 | 361 | 4,133 → 3,770 |
| `cssd-v46-80-layout-touch` | 2 | 483 | 3,554 → 3,069 |
| `cssd-v46-46-overseas-style` | 1 | 111 | 6,476 → 6,364 |
| `cssd-v46-47-scholar-overseas-style` | 1 | 53 | 1,510 → 1,456 |
| `cssd-v46-55-theme-switch` | 1 | 80 | 17,058 → 16,977 |
| `cssd-v46-80-design-system` | 1 | 64 | 28,176 → 28,111 |
| `cssd-v46-80-home-note` | 1 | 224 | 551 → 326 |

### 5.2 全量删除选择器（改前命中 0 / 删除后命中 0）

| # | 样式块 | 选择器 | 字节 |
|---:|---|---|---:|
| 1 | `(无 id 内联块)` | `.lb` | 184 |
| 2 | `(无 id 内联块)` | `.hero` | 197 |
| 3 | `(无 id 内联块)` | `.o2` | 145 |
| 4 | `(无 id 内联块)` | `.o3` | 149 |
| 5 | `(无 id 内联块)` | `.hc` | 59 |
| 6 | `(无 id 内联块)` | `.pd` | 120 |
| 7 | `(无 id 内联块)` | `.h1` | 196 |
| 8 | `(无 id 内联块)` | `.hs` | 153 |
| 9 | `(无 id 内联块)` | `.hd` | 89 |
| 10 | `(无 id 内联块)` | `.hb` | 83 |
| 11 | `(无 id 内联块)` | `.bp` | 222 |
| 12 | `(无 id 内联块)` | `.kpis` | 66 |
| 13 | `(无 id 内联块)` | `.kdiv` | 68 |
| 14 | `(无 id 内联块)` | `.sed` | 55 |
| 15 | `(无 id 内联块)` | `.rb-vp` | 94 |
| 16 | `(无 id 内联块)` | `.rb-govt` | 96 |
| 17 | `(无 id 内联块)` | `.td-sci` | 91 |
| 18 | `(无 id 内联块)` | `.td-hu` | 88 |
| 19 | `(无 id 内联块)` | `.td-train` | 93 |
| 20 | `(无 id 内联块)` | `.td-trad` | 92 |
| 21 | `(无 id 内联块)` | `.td-mgmt` | 92 |
| 22 | `(无 id 内联块)` | `.td-rehab` | 93 |
| 23 | `(无 id 内联块)` | `.td-pe` | 90 |
| 24 | `(无 id 内联块)` | `.td-eng` | 91 |
| 25 | `(无 id 内联块)` | `.td-outdoor` | 93 |
| 26 | `(无 id 内联块)` | `.tlst` | 65 |
| 27 | `(无 id 内联块)` | `.disc-grid` | 90 |
| 28 | `(无 id 内联块)` | `.dc` | 116 |
| 29 | `(无 id 内联块)` | `.dch` | 69 |
| 30 | `(无 id 内联块)` | `.dci` | 134 |
| 31 | `(无 id 内联块)` | `.dcc` | 84 |
| 32 | `(无 id 内联块)` | `.dcb` | 25 |
| 33 | `(无 id 内联块)` | `.dcd` | 72 |
| 34 | `(无 id 内联块)` | `.dccs` | 42 |
| 35 | `(无 id 内联块)` | `.dcp` | 138 |
| 36 | `(无 id 内联块)` | `.hinfo` | 130 |
| 37 | `(无 id 内联块)` | `.hinfo h4` | 146 |
| 38 | `(无 id 内联块)` | `.hinfo p` | 58 |
| 39 | `(无 id 内联块)` | `.hg` | 83 |
| 40 | `(无 id 内联块)` | `.hc2` | 117 |
| 41 | `(无 id 内联块)` | `.hch` | 53 |
| 42 | `(无 id 内联块)` | `.hcb` | 28 |
| 43 | `(无 id 内联块)` | `.ma` | 147 |
| 44 | `(无 id 内联块)` | `.ic` | 116 |
| 45 | `(无 id 内联块)` | `.ich` | 69 |
| 46 | `(无 id 内联块)` | `.icico` | 136 |
| 47 | `(无 id 内联块)` | `.icn` | 123 |
| 48 | `(无 id 内联块)` | `.ict` | 37 |
| 49 | `(无 id 内联块)` | `.icb` | 25 |
| 50 | `(无 id 内联块)` | `.ismini` | 134 |
| 51 | `(无 id 内联块)` | `.isav` | 148 |
| 52 | `(无 id 内联块)` | `.isn` | 38 |
| 53 | `(无 id 内联块)` | `.isr` | 38 |
| 54 | `(无 id 内联块)` | `.memtag` | 230 |
| 55 | `(无 id 内联块)` | `mark` | 69 |
| 56 | `(无 id 内联块)` | `.inst-tabs` | 83 |
| 57 | `(无 id 内联块)` | `.inst-tab` | 165 |
| 58 | `(无 id 内联块)` | `.inst-tab.on-inst` | 93 |
| 59 | `(无 id 内联块)` | `.tb-expert` | 97 |
| 60 | `(无 id 内联块)` | `.pt-intl` | 96 |
| 61 | `(无 id 内联块)` | `.pt-oly` | 95 |
| 62 | `(无 id 内联块)` | `.pt-comp` | 90 |
| 63 | `(无 id 内联块)` | `.pt-ex` | 92 |
| 64 | `(无 id 内联块)` | `.pt-cog` | 91 |
| 65 | `(无 id 内联块)` | `.pt-health` | 94 |
| 66 | `(无 id 内联块)` | `.pt-dec` | 93 |
| 67 | `(无 id 内联块)` | `.pt-assess` | 100 |
| 68 | `(无 id 内联块)` | `.pt-bds` | 95 |
| 69 | `(无 id 内联块)` | `.pt-hat` | 96 |
| 70 | `(无 id 内联块)` | `.pt-who` | 109 |
| 71 | `(无 id 内联块)` | `.pt-diss` | 97 |
| 72 | `(无 id 内联块)` | `.plink` | 151 |
| 73 | `(无 id 内联块)` | `.pe-t-policy` | 96 |
| 74 | `(无 id 内联块)` | `.pe-t-curric` | 97 |
| 75 | `(无 id 内联块)` | `.pe-t-teach` | 96 |
| 76 | `(无 id 内联块)` | `.pe-t-fit` | 94 |
| 77 | `(无 id 内联块)` | `.pe-t-std` | 92 |
| 78 | `(无 id 内联块)` | `.pe-t-icl` | 94 |
| 79 | `(无 id 内联块)` | `.pe-t-sport` | 96 |
| 80 | `(无 id 内联块)` | `.pe-t-eval` | 95 |
| 81 | `(无 id 内联块)` | `.cj-card-bar` | 86 |
| 82 | `(无 id 内联块)` | `.cj-disc` | 185 |
| 83 | `(无 id 内联块)` | `.cj-disc.violet-disc` | 101 |
| 84 | `(无 id 内联块)` | `.phd-fb` | 87 |
| 85 | `(无 id 内联块)` | `.phd-fb button` | 209 |
| 86 | `(无 id 内联块)` | `.phd-tw` | 94 |
| 87 | `(无 id 内联块)` | `.phd-t` | 61 |
| 88 | `(无 id 内联块)` | `.phd-t th` | 191 |
| 89 | `(无 id 内联块)` | `.phd-t td` | 88 |
| 90 | `(无 id 内联块)` | `.rb` | 157 |
| 91 | `(无 id 内联块)` | `.rAp` | 87 |
| 92 | `(无 id 内联块)` | `.rA` | 88 |
| 93 | `(无 id 内联块)` | `.rAm` | 87 |
| 94 | `(无 id 内联块)` | `.rBp` | 87 |
| 95 | `(无 id 内联块)` | `.rB` | 88 |
| 96 | `(无 id 内联块)` | `.rBm` | 89 |
| 97 | `(无 id 内联块)` | `.rCp` | 89 |
| 98 | `(无 id 内联块)` | `.rC` | 90 |
| 99 | `(无 id 内联块)` | `.rCm` | 91 |
| 100 | `(无 id 内联块)` | `.rNew` | 90 |
| 101 | `(无 id 内联块)` | `.phd-sn` | 119 |
| 102 | `(无 id 内联块)` | `.phd-ty` | 149 |
| 103 | `(无 id 内联块)` | `.phd-card` | 159 |
| 104 | `(无 id 内联块)` | `.phd-tab` | 203 |
| 105 | `(无 id 内联块)` | `.sci-btn` | 203 |
| 106 | `(无 id 内联块)` | `.sci-topic-grid` | 116 |
| 107 | `(无 id 内联块)` | `.sci-topic-card` | 145 |
| 108 | `(无 id 内联块)` | `.sci-topic-card.selected` | 79 |
| 109 | `(无 id 内联块)` | `.sci-topic-icon` | 52 |
| 110 | `(无 id 内联块)` | `.sci-topic-name` | 94 |
| 111 | `(无 id 内联块)` | `.sci-topic-cnt` | 81 |
| 112 | `(无 id 内联块)` | `.sci-topic-desc` | 89 |
| 113 | `(无 id 内联块)` | `.sci-sec-hd` | 131 |
| 114 | `(无 id 内联块)` | `.sci-sec-hd h3` | 103 |
| 115 | `(无 id 内联块)` | `.sci-sec-badge` | 168 |
| 116 | `(无 id 内联块)` | `.sci-scholar-grid` | 118 |
| 117 | `(无 id 内联块)` | `.sci-scard` | 141 |
| 118 | `(无 id 内联块)` | `.sci-scard-top` | 75 |
| 119 | `(无 id 内联块)` | `.sci-scard-meta` | 36 |
| 120 | `(无 id 内联块)` | `.sci-scard-name` | 109 |
| 121 | `(无 id 内联块)` | `.sci-scard-inst` | 58 |
| 122 | `(无 id 内联块)` | `.sci-scard-r` | 178 |
| 123 | `(无 id 内联块)` | `.sci-scard-tags` | 53 |
| 124 | `(无 id 内联块)` | `.sci-tag` | 77 |
| 125 | `(无 id 内联块)` | `.sci-tag-hat` | 95 |
| 126 | `(无 id 内联块)` | `.sci-tag-hon` | 97 |
| 127 | `(无 id 内联块)` | `.sci-inst-list` | 59 |
| 128 | `(无 id 内联块)` | `.sci-inst-row` | 184 |
| 129 | `(无 id 内联块)` | `.sci-inst-rank` | 117 |
| 130 | `(无 id 内联块)` | `.sci-inst-name` | 116 |
| 131 | `(无 id 内联块)` | `.sci-inst-cnt` | 112 |
| 132 | `(无 id 内联块)` | `.sci-inst-bar` | 104 |
| 133 | `(无 id 内联块)` | `.sci-inst-bar-fill` | 100 |
| 134 | `(无 id 内联块)` | `.sci-empty` | 84 |
| 135 | `(无 id 内联块)` | `.nb-drop` | 28 |
| 136 | `(无 id 内联块)` | `.nb-has-drop` | 54 |
| 137 | `(无 id 内联块)` | `.nb-dropdown` | 290 |
| 138 | `(无 id 内联块)` | `.ndd-btn` | 216 |
| 139 | `(无 id 内联块)` | `.ndd-icon` | 71 |
| 140 | `(无 id 内联块)` | `.ndd-txt` | 53 |
| 141 | `(无 id 内联块)` | `.ndd-txt b` | 59 |
| 142 | `(无 id 内联块)` | `.ndd-txt small` | 79 |
| 143 | `(无 id 内联块)` | `.dlab-btn` | 204 |
| 144 | `(无 id 内联块)` | `.dlab-topic-grid` | 117 |
| 145 | `(无 id 内联块)` | `.dlab-topic-card` | 146 |
| 146 | `(无 id 内联块)` | `.dlab-topic-icon` | 53 |
| 147 | `(无 id 内联块)` | `.dlab-topic-name` | 95 |
| 148 | `(无 id 内联块)` | `.dlab-topic-cnt` | 82 |
| 149 | `(无 id 内联块)` | `.dlab-topic-desc` | 90 |
| 150 | `(无 id 内联块)` | `.dlab-sec-hd` | 132 |
| 151 | `(无 id 内联块)` | `.dlab-sec-hd h3` | 104 |
| 152 | `(无 id 内联块)` | `.dlab-sec-badge` | 128 |
| 153 | `(无 id 内联块)` | `.dlab-scholar-grid` | 119 |
| 154 | `(无 id 内联块)` | `.dlab-scard` | 164 |
| 155 | `(无 id 内联块)` | `.dlab-scard-top` | 76 |
| 156 | `(无 id 内联块)` | `.dlab-scard-meta` | 37 |
| 157 | `(无 id 内联块)` | `.dlab-scard-name` | 110 |
| 158 | `(无 id 内联块)` | `.dlab-scard-inst` | 59 |
| 159 | `(无 id 内联块)` | `.dlab-scard-r` | 179 |
| 160 | `(无 id 内联块)` | `.dlab-scard-tags` | 54 |
| 161 | `(无 id 内联块)` | `.dlab-tag` | 78 |
| 162 | `(无 id 内联块)` | `.dlab-tag-hat` | 96 |
| 163 | `(无 id 内联块)` | `.dlab-tag-hon` | 98 |
| 164 | `(无 id 内联块)` | `.dlab-inst-list` | 60 |
| 165 | `(无 id 内联块)` | `.dlab-inst-row` | 211 |
| 166 | `(无 id 内联块)` | `.dlab-inst-rank` | 118 |
| 167 | `(无 id 内联块)` | `.dlab-inst-name` | 117 |
| 168 | `(无 id 内联块)` | `.dlab-inst-cnt` | 99 |
| 169 | `(无 id 内联块)` | `.dlab-inst-bar` | 106 |
| 170 | `(无 id 内联块)` | `.dlab-inst-bar-fill` | 51 |
| 171 | `(无 id 内联块)` | `.l1-tabs` | 163 |
| 172 | `(无 id 内联块)` | `.l3-badge-region` | 106 |
| 173 | `(无 id 内联块)` | `.l3-disc-cnt` | 79 |
| 174 | `(无 id 内联块)` | `.l3-disc-bar` | 110 |
| 175 | `(无 id 内联块)` | `.l3-disc-bar-fill` | 49 |
| 176 | `(无 id 内联块)` | `#navOverlay` | 76 |
| 177 | `(无 id 内联块)` | `#navOverlay.show` | 32 |
| 178 | `(无 id 内联块)` | `.mod` | 67 |
| 179 | `(无 id 内联块)` | `.fc` | 156 |
| 180 | `(无 id 内联块)` | `.h1` | 50 |
| 181 | `(无 id 内联块)` | `.dp-tab` | 200 |
| 182 | `(无 id 内联块)` | `.dp-timeline` | 68 |
| 183 | `(无 id 内联块)` | `.dp-year-row` | 53 |
| 184 | `(无 id 内联块)` | `.dp-year-label` | 211 |
| 185 | `(无 id 内联块)` | `.dp-year-items` | 82 |
| 186 | `(无 id 内联块)` | `.dp-inst-chip` | 209 |
| 187 | `(无 id 内联块)` | `.dp-inst-chip.dual` | 99 |
| 188 | `(无 id 内联块)` | `.hb` | 84 |
| 189 | `(无 id 内联块)` | `.hb-btn` | 227 |
| 190 | `(无 id 内联块)` | `.hb-inst` | 89 |
| 191 | `(无 id 内联块)` | `.hb-disc` | 89 |
| 192 | `(无 id 内联块)` | `.hb-hat` | 88 |
| 193 | `(无 id 内联块)` | `.hb-deg` | 88 |
| 194 | `(无 id 内联块)` | `.hb-btn svg` | 39 |
| 195 | `(无 id 内联块)` | `.ctx-menu` | 37 |
| 196 | `(无 id 内联块)` | `.ctx-item` | 160 |
| 197 | `(无 id 内联块)` | `.hero` | 371 |
| 198 | `(无 id 内联块)` | `.o2` | 80 |
| 199 | `(无 id 内联块)` | `.o3` | 79 |
| 200 | `(无 id 内联块)` | `.h1` | 119 |
| 201 | `(无 id 内联块)` | `.hd` | 142 |
| 202 | `(无 id 内联块)` | `.hd b` | 54 |
| 203 | `(无 id 内联块)` | `.hb` | 52 |
| 204 | `(无 id 内联块)` | `.bp` | 279 |
| 205 | `(无 id 内联块)` | `.hb-btn` | 153 |
| 206 | `(无 id 内联块)` | `.kpis` | 244 |
| 207 | `(无 id 内联块)` | `.ctx-menu` | 144 |
| 208 | `(无 id 内联块)` | `.ctx-item` | 126 |
| 209 | `(无 id 内联块)` | `.skeleton-line` | 231 |
| 210 | `(无 id 内联块)` | `.phd-card` | 93 |
| 211 | `(无 id 内联块)` | `#eliteStrip` | 60 |
| 212 | `(无 id 内联块)` | `.prov-tag` | 108 |
| 213 | `(无 id 内联块)` | `.mc-scholars-grid` | 114 |
| 214 | `(无 id 内联块)` | `.youth-level-A` | 67 |
| 215 | `(无 id 内联块)` | `.youth-level-B` | 67 |
| 216 | `(无 id 内联块)` | `.youth-level-C` | 67 |
| 217 | `(无 id 内联块)` | `.typewriter-cursor` | 217 |
| 218 | `(无 id 内联块)` | `.toast-item` | 350 |
| 219 | `(无 id 内联块)` | `.toast-item.success` | 74 |
| 220 | `(无 id 内联块)` | `.toast-item.info` | 71 |
| 221 | `(无 id 内联块)` | `.toast-item.out` | 59 |
| 222 | `(无 id 内联块)` | `mark` | 121 |
| 223 | `(无 id 内联块)` | `.mtp-av-wrap` | 38 |
| 224 | `(无 id 内联块)` | `.kpis` | 89 |
| 225 | `(无 id 内联块)` | `#loadMoreBtn` | 317 |
| 226 | `(无 id 内联块)` | `.route-history-tools` | 295 |
| 227 | `(无 id 内联块)` | `.route-history-tools button` | 390 |
| 228 | `(无 id 内联块)` | `.brand-logo, .logo-text, .site-logo` | 272 |
| 229 | `(无 id 内联块)` | `.hero, #heroSection, .hero-section` | 80 |
| 230 | `(无 id 内联块)` | `.hero > *, #heroSection > *` | 63 |
| 231 | `(无 id 内联块)` | `.hero h1, #heroSection h1, .hero-title` | 407 |
| 232 | `(无 id 内联块)` | `.hero p, #heroSection p, .hero-sub` | 157 |
| 233 | `(无 id 内联块)` | `.hb-btn, .hero-btn` | 218 |
| 234 | `(无 id 内联块)` | `.kpis` | 121 |
| 235 | `(无 id 内联块)` | `.home-dashboard, #homeDashboard, .dash-entries` | 202 |
| 236 | `(无 id 内联块)` | `.dash-card, .entry-card, .home-entry, .home-dashboard > a, .home-dashboard > button, #homeDashboard > a, #homeDashboard > button, .dash-entries > a, .dash-entries > button` | 933 |
| 237 | `(无 id 内联块)` | `.dash-icon, .entry-icon` | 158 |
| 238 | `(无 id 内联块)` | `.section-title, .sec-title` | 235 |
| 239 | `(无 id 内联块)` | `.data-label, .dlbl` | 186 |
| 240 | `(无 id 内联块)` | `.data-val, .dval` | 155 |
| 241 | `(无 id 内联块)` | `.footer-grid, .site-footer .fg` | 150 |
| 242 | `(无 id 内联块)` | `footer a, .site-footer a` | 149 |
| 243 | `(无 id 内联块)` | `.footer-bottom, .site-footer .fb` | 305 |
| 244 | `(无 id 内联块)` | `.toast-item` | 408 |
| 245 | `(无 id 内联块)` | `.toast-item.success` | 223 |
| 246 | `(无 id 内联块)` | `.toast-item.info` | 217 |
| 247 | `(无 id 内联块)` | `.toast-item.error` | 97 |
| 248 | `(无 id 内联块)` | `.route-history-tools` | 283 |
| 249 | `(无 id 内联块)` | `.route-history-tools button` | 324 |
| 250 | `(无 id 内联块)` | `.pg-btn, .pagination button` | 354 |
| 251 | `(无 id 内联块)` | `#eliteStrip` | 341 |
| 252 | `(无 id 内联块)` | `.jnl-filter-row` | 113 |
| 253 | `(无 id 内联块)` | `.jnl-filter-lbl` | 204 |
| 254 | `(无 id 内联块)` | `.jnl-badge-ei` | 113 |
| 255 | `(无 id 内联块)` | `.jnl-badge-new` | 113 |
| 256 | `(无 id 内联块)` | `.jnl-rank-num` | 121 |
| 257 | `(无 id 内联块)` | `.jnl-rank-top` | 51 |
| 258 | `(无 id 内联块)` | `.fdr-filter-bar` | 113 |
| 259 | `(无 id 内联块)` | `.fdr-t1` | 98 |
| 260 | `(无 id 内联块)` | `.fdr-t2` | 98 |
| 261 | `(无 id 内联块)` | `.fdr-t3` | 98 |
| 262 | `(无 id 内联块)` | `.fdr-t4` | 98 |
| 263 | `(无 id 内联块)` | `.fdr-timeline-wrap` | 66 |
| 264 | `(无 id 内联块)` | `.fdr-tl-node` | 237 |
| 265 | `(无 id 内联块)` | `.fdr-tl-node-t1` | 83 |
| 266 | `(无 id 内联块)` | `.fdr-tl-node-t2` | 42 |
| 267 | `(无 id 内联块)` | `.fdr-tl-node-t3` | 42 |
| 268 | `(无 id 内联块)` | `.fdr-tl-node-t4` | 42 |
| 269 | `(无 id 内联块)` | `.hero` | 507 |
| 270 | `(无 id 内联块)` | `.h1` | 213 |
| 271 | `(无 id 内联块)` | `.hs` | 173 |
| 272 | `(无 id 内联块)` | `.hd` | 200 |
| 273 | `(无 id 内联块)` | `.kpis` | 474 |
| 274 | `(无 id 内联块)` | `.bp` | 470 |
| 275 | `(无 id 内联块)` | `.ic` | 293 |
| 276 | `(无 id 内联块)` | `.dc` | 293 |
| 277 | `(无 id 内联块)` | `.toast-item` | 240 |
| 278 | `(无 id 内联块)` | `mark` | 176 |
| 279 | `(无 id 内联块)` | `.ctx-menu` | 239 |
| 280 | `(无 id 内联块)` | `.route-history-tools` | 248 |
| 281 | `(无 id 内联块)` | `.hero .h1` | 173 |
| 282 | `(无 id 内联块)` | `.hero` | 375 |
| 283 | `(无 id 内联块)` | `.hd` | 50 |
| 284 | `(无 id 内联块)` | `.hd b` | 70 |
| 285 | `(无 id 内联块)` | `.bp` | 311 |
| 286 | `(无 id 内联块)` | `.kpis` | 470 |
| 287 | `(无 id 内联块)` | `.sed` | 114 |
| 288 | `(无 id 内联块)` | `.o2` | 93 |
| 289 | `(无 id 内联块)` | `.o3` | 94 |
| 290 | `(无 id 内联块)` | `.cnki-home-directory` | 182 |
| 291 | `(无 id 内联块)` | `.cnki-dir-shell` | 253 |
| 292 | `(无 id 内联块)` | `.cnki-dir-head` | 110 |
| 293 | `(无 id 内联块)` | `.cnki-dir-head .sed` | 46 |
| 294 | `(无 id 内联块)` | `.cnki-dir-update` | 231 |
| 295 | `(无 id 内联块)` | `.cnki-dir-update span,.cnki-dir-update em` | 89 |
| 296 | `(无 id 内联块)` | `.cnki-dir-update b` | 93 |
| 297 | `(无 id 内联块)` | `.cnki-search-panel` | 231 |
| 298 | `(无 id 内联块)` | `.cnki-search-main` | 253 |
| 299 | `(无 id 内联块)` | `.cnki-search-icon` | 175 |
| 300 | `(无 id 内联块)` | `.cnki-search-main b` | 83 |
| 301 | `(无 id 内联块)` | `.cnki-search-main div span` | 89 |
| 302 | `(无 id 内联块)` | `.cnki-search-main kbd` | 216 |
| 303 | `(无 id 内联块)` | `.cnki-search-actions` | 102 |
| 304 | `(无 id 内联块)` | `.cnki-search-actions button,.cnki-quick-strip button` | 274 |
| 305 | `(无 id 内联块)` | `.cnki-dir-layout` | 75 |
| 306 | `(无 id 内联块)` | `.cnki-primary-index,.cnki-topic-board` | 148 |
| 307 | `(无 id 内联块)` | `.cnki-col-title` | 169 |
| 308 | `(无 id 内联块)` | `.cnki-index-row` | 304 |
| 309 | `(无 id 内联块)` | `.cnki-index-row + .cnki-index-row` | 50 |
| 310 | `(无 id 内联块)` | `.cnki-row-code` | 112 |
| 311 | `(无 id 内联块)` | `.cnki-row-title` | 149 |
| 312 | `(无 id 内联块)` | `.cnki-row-desc` | 105 |
| 313 | `(无 id 内联块)` | `.cnki-row-go` | 134 |
| 314 | `(无 id 内联块)` | `.cnki-topic-grid` | 85 |
| 315 | `(无 id 内联块)` | `.cnki-topic-grid button` | 338 |
| 316 | `(无 id 内联块)` | `.cnki-topic-grid b` | 167 |
| 317 | `(无 id 内联块)` | `.cnki-topic-grid span` | 84 |
| 318 | `(无 id 内联块)` | `.cnki-meta-strip` | 162 |
| 319 | `(无 id 内联块)` | `.cnki-meta-strip span` | 161 |
| 320 | `(无 id 内联块)` | `.cnki-meta-strip b` | 113 |
| 321 | `(无 id 内联块)` | `.cnki-quick-strip` | 131 |
| 322 | `(无 id 内联块)` | `.hero .hs` | 80 |
| 323 | `(无 id 内联块)` | `.hero .hd` | 84 |
| 324 | `(无 id 内联块)` | `.hero .hd b` | 50 |
| 325 | `(无 id 内联块)` | `.hero .kpis` | 95 |
| 326 | `(无 id 内联块)` | `.hero .kpis .kdiv` | 47 |
| 327 | `(无 id 内联块)` | `.h1` | 49 |
| 328 | `(无 id 内联块)` | `.hd` | 27 |
| 329 | `(无 id 内联块)` | `.kpi-number` | 87 |
| 330 | `(无 id 内联块)` | `.modal-data-row` | 67 |
| 331 | `nopssProjectStyle` | `.gsr-va-btn` | 253 |
| 332 | `nopssProjectStyle` | `.claim-btn` | 268 |
| 333 | `nopssProjectStyle` | `.ft-compliance` | 117 |
| 334 | `nopssProjectStyle` | `.ft-compliance a,.ft-compliance button` | 191 |
| 335 | `nopssProjectStyle` | `.ft-compliance .ft-sep` | 55 |
| 336 | `nopssProjectStyle` | `.pledge-section` | 145 |
| 337 | `nopssProjectStyle` | `.pledge-hdr` | 139 |
| 338 | `nopssProjectStyle` | `.pledge-hdr-icon` | 61 |
| 339 | `nopssProjectStyle` | `.pledge-hdr-title` | 169 |
| 340 | `nopssProjectStyle` | `.pledge-hdr-sub` | 64 |
| 341 | `nopssProjectStyle` | `.pledge-grid` | 71 |
| 342 | `nopssProjectStyle` | `.pledge-item` | 196 |
| 343 | `nopssProjectStyle` | `.pledge-num` | 236 |
| 344 | `nopssProjectStyle` | `.pledge-text` | 62 |
| 345 | `nopssProjectStyle` | `.pledge-text b` | 79 |
| 346 | `nopssProjectStyle` | `.quality-row` | 95 |
| 347 | `nopssProjectStyle` | `.qbadge` | 193 |
| 348 | `nopssProjectStyle` | `.sn-link-plain` | 67 |
| 349 | `(无 id 内联块)` | `.cnki-jrnl-tag` | 190 |
| 350 | `(无 id 内联块)` | `#homeUpdateDate` | 31 |
| 351 | `(无 id 内联块)` | `.hero .hd b` | 43 |
| 352 | `(无 id 内联块)` | `.cnki-dir-update` | 34 |
| 353 | `(无 id 内联块)` | `.an-wrap` | 65 |
| 354 | `(无 id 内联块)` | `.an-hero` | 230 |
| 355 | `(无 id 内联块)` | `.an-ey` | 126 |
| 356 | `(无 id 内联块)` | `.an-hero h1` | 178 |
| 357 | `(无 id 内联块)` | `.an-hero p` | 83 |
| 358 | `(无 id 内联块)` | `.an-datebox` | 154 |
| 359 | `(无 id 内联块)` | `.an-datebox span,.an-datebox em` | 96 |
| 360 | `(无 id 内联块)` | `.an-datebox b` | 107 |
| 361 | `(无 id 内联块)` | `.an-kpis` | 92 |
| 362 | `(无 id 内联块)` | `.an-kpis div` | 120 |
| 363 | `(无 id 内联块)` | `.an-kpis b` | 103 |
| 364 | `(无 id 内联块)` | `.an-kpis span` | 75 |
| 365 | `(无 id 内联块)` | `.an-toolbar` | 118 |
| 366 | `(无 id 内联块)` | `.an-tabs` | 46 |
| 367 | `(无 id 内联块)` | `.an-tab,.an-sync-btn` | 198 |
| 368 | `(无 id 内联块)` | `.an-sync-btn` | 46 |
| 369 | `(无 id 内联块)` | `.an-layout` | 94 |
| 370 | `(无 id 内联块)` | `.an-section-head` | 105 |
| 371 | `(无 id 内联块)` | `.an-section-head h2` | 147 |
| 372 | `(无 id 内联块)` | `.an-section-head span` | 54 |
| 373 | `(无 id 内联块)` | `.an-spotlight` | 83 |
| 374 | `(无 id 内联块)` | `.an-stream` | 55 |
| 375 | `(无 id 内联块)` | `.an-side` | 79 |
| 376 | `(无 id 内联块)` | `.an-side-block` | 29 |
| 377 | `(无 id 内联块)` | `.an-side-block h3` | 149 |
| 378 | `(无 id 内联块)` | `.an-side-block button,.an-sources a,.an-sources button` | 299 |
| 379 | `(无 id 内联块)` | `.an-note` | 70 |
| 380 | `(无 id 内联块)` | `.crs-chip` | 271 |
| 381 | `(无 id 内联块)` | `.crs-chip i` | 90 |
| 382 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .hero` | 139 |
| 383 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .hc` | 39 |
| 384 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .h1` | 107 |
| 385 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .hs` | 111 |
| 386 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .hd` | 91 |
| 387 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .hb` | 56 |
| 388 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .bp` | 70 |
| 389 | `cssd-v46-40-dark-polish-theme` | `body.cssd-v46-40 .kpis` | 144 |
| 390 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 #home-dashboard` | 65 |
| 391 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-dir-shell` | 172 |
| 392 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-dir-head` | 155 |
| 393 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-dir-head .sed` | 68 |
| 394 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-search-panel, body.cssd-v46-42 .cnki-quick-strip` | 100 |
| 395 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-dir-layout` | 87 |
| 396 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-primary-index, body.cssd-v46-42 .cnki-topic-board` | 122 |
| 397 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-index-row` | 64 |
| 398 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-topic-grid` | 95 |
| 399 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-topic-grid button` | 72 |
| 400 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-meta-strip` | 65 |
| 401 | `cssd-v46-42-home-dedupe-theme` | `body.cssd-v46-42 .cnki-dir-update span` | 71 |
| 402 | `cssd-v46-46-overseas-style` | `body.cssd-v46-46 #nb-overseas` | 111 |
| 403 | `cssd-v46-47-scholar-overseas-style` | `body.cssd-v46-47 #nb-overseas` | 53 |
| 404 | `cssd-v46-53-visual-enhancement` | `.hero` | 99 |
| 405 | `cssd-v46-53-visual-enhancement` | `.h1` | 64 |
| 406 | `cssd-v46-53-visual-enhancement` | `.hs` | 35 |
| 407 | `cssd-v46-53-visual-enhancement` | `.cnki-dir-shell` | 135 |
| 408 | `cssd-v46-53-visual-enhancement` | `.cnki-index-row` | 101 |
| 409 | `cssd-v46-53-visual-enhancement` | `.dc` | 89 |
| 410 | `cssd-v46-53-visual-enhancement` | `.hc2` | 67 |
| 411 | `cssd-v46-53-visual-enhancement` | `.ic` | 89 |
| 412 | `cssd-v46-53-visual-enhancement` | `.pledge-item` | 53 |
| 413 | `cssd-v46-53-visual-enhancement` | `.hb-btn` | 61 |
| 414 | `cssd-v46-53-visual-enhancement` | `mark` | 98 |
| 415 | `cssd-v46-54-typography-elegance` | `.h1` | 35 |
| 416 | `cssd-v46-54-typography-elegance` | `.hs` | 35 |
| 417 | `cssd-v46-54-typography-elegance` | `.hd` | 88 |
| 418 | `cssd-v46-54-typography-elegance` | `.sed` | 62 |
| 419 | `cssd-v46-54-typography-elegance` | `.dch .dct,.dcb h3,.dcp` | 54 |
| 420 | `cssd-v46-54-typography-elegance` | `.dc` | 58 |
| 421 | `cssd-v46-54-typography-elegance` | `.hc2` | 59 |
| 422 | `cssd-v46-54-typography-elegance` | `.ic` | 58 |
| 423 | `cssd-v46-54-typography-elegance` | `.sed` | 31 |
| 424 | `cssd-v46-54-typography-elegance` | `.disc-grid` | 30 |
| 425 | `cssd-v46-54-typography-elegance` | `.hg` | 23 |
| 426 | `cssd-v46-54-typography-elegance` | `.ft-compliance` | 46 |
| 427 | `cssd-v46-55-theme-switch` | `::view-transition-old(root),::view-transition-new(root)` | 80 |
| 428 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-row-desc, body.cssd-v46-42 .cnki-row-desc, body.cssd-v46-43 .cnki-row-desc` | 127 |
| 429 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-row-go, body.cssd-v46-42 .cnki-row-go, body.cssd-v46-43 .cnki-row-go` | 169 |
| 430 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-meta-strip span, body.cssd-v46-42 .cnki-meta-strip span, body.cssd-v46-43 .cnki-meta-strip span` | 148 |
| 431 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-meta-strip b, body.cssd-v46-42 .cnki-meta-strip b, body.cssd-v46-43 .cnki-meta-strip b` | 139 |
| 432 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-topic-grid b, body.cssd-v46-42 .cnki-topic-grid b, body.cssd-v46-43 .cnki-topic-grid b` | 139 |
| 433 | `cssd-v46-57-font-contrast-fixes` | `body.cssd-v46-40 .cnki-topic-grid span, body.cssd-v46-42 .cnki-topic-grid span, body.cssd-v46-43 .cnki-topic-grid span` | 148 |
| 434 | `cssd-v46-80-design-system` | `.sed` | 64 |
| 435 | `cssd-v46-80-final-style` | `.h1` | 31 |
| 436 | `cssd-v46-80-final-style` | `.hero` | 107 |
| 437 | `cssd-v46-80-final-style` | `.hero .hc` | 37 |
| 438 | `cssd-v46-80-final-style` | `.hero .hb` | 56 |
| 439 | `cssd-v46-80-layout-touch` | `.cnki-index-note` | 356 |
| 440 | `cssd-v46-80-layout-touch` | `.cnki-index-note b` | 127 |
| 441 | `cssd-v46-80-home-note` | `.cnki-index-note` | 224 |
| 442 | `cssd-v46-87-site-nav` | `.site-nav-grid` | 121 |
| 443 | `cssd-v46-87-site-nav` | `.site-nav-card` | 181 |
| 444 | `cssd-v46-87-site-nav` | `.site-nav-hd` | 235 |
| 445 | `cssd-v46-87-site-nav` | `.site-nav-item` | 179 |
| 446 | `cssd-v46-87-site-nav` | `.site-nav-item b` | 65 |
| 447 | `cssd-v46-87-site-nav` | `.site-nav-item span` | 67 |
| 448 | `cssd-v46-87-symmetric` | `#siteNav .sed` | 44 |
| 449 | `cssd-v46-87-symmetric` | `#siteNav .site-nav-grid` | 115 |
| 450 | `cssd-v46-87-symmetric` | `#siteNav .site-nav-card` | 170 |
| 451 | `cssd-v46-87-symmetric` | `.cnki-dir-layout` | 107 |
| 452 | `cssd-v46-87-symmetric` | `.cnki-topic-grid` | 123 |

## 六、未达标项及原因

### 6.1 <200KB 目标未达成

改后 index.html 不可删/本轮未动的构成占比：

| 构成 | 字节 | 占比 | 说明 |
|---|---:|---:|---|
| 内联脚本（47 块） | 455,957 | 39.0% | 本轮按任务边界**不外置、不改动**；含目录渲染、主题切换、补丁脚本等功能代码 |
| 内联样式（71 块） | 551,460 | 47.2% | 含仍在命中的 live 规则，以及保守保留的主题态/伪态/媒体查询/令牌遗留规则；本轮仅清未命中项 |
| HTML 标记、文本与注释（其余） | 161,799 | 13.8% | 页面骨架、文案、版本化补丁注释 |

- 外链资产不计入 index.html 字节：最大视图引擎 `sports-scholars-data.b315b05d.js` 7.84 MB（独立长缓存），其余外链 JS/CSS 见静态清单。
- 要把 index.html 压到 200KB 以下，单靠清死样式不够：需要后续把内联脚本按路由/功能外置、内联样式拆分关键 CSS 与路由样式，并剥离历史补丁残留；本轮均未执行。

### 6.2 关键 CSS 口径说明

- 窄口径（仅当前可见元素规则）：11,467 字节 / 82 条，**<40KB 达标**；该口径基于 `offsetParent` 与计算样式判定，固定/定位节点可能被低估，为下限估计。
- 宽口径（home 视图整棵 DOM 命中规则）：204,554 字节 / 1,419 条，超 40KB；主因是 SPA 常驻隐藏视图的遗留规则仍参与样式表。

## 七、验收记录

| 门禁 | 命令 | 结果 |
|---|---|---|
| 渲染验收 | `python3 scripts/preflight_render.py --base http://localhost:8826/index.html` | exit 0：pageerror 0、4xx 0、320/375/768/1280 无横向溢出、KPI 六格非空、学者卡 60、详情弹窗可见、七路由全部命中对应视图 |
| 资源引用 | `node scripts/check-asset-refs.cjs` | exit 0，HTML 本地资源引用全部存在 |
| 缓存哈希 | `node scripts/cache-bust.mjs --check` | exit 0，带哈希资产与内容一致，无需重命名 |

验收口径复核：七路由视图 `vw-scholars / vw-institutions / vw-projects / vw-journals / vw-classify / vw-hats / vw-home` 全部命中；弹窗 `#ov` 可见；封面图无 `naturalWidth=0` 的非懒加载项。

## 八、改动文件清单

| 文件 | 改动 |
|---|---|
| `index.html` | 删除 1,112 行（452 条内联 CSS 规则），无新增行；内联脚本块逐字节未变 |
| `docs/reports/html-budget.md` | 本报告 |

- 未改动 `.github/workflows/`；未改动任何外链 JS/CSS 资产；未改动 scholars 数据与视图引擎脚本；未改动内联功能脚本；live 重复规则保留（见 5.3）。

## 九、备注

- **未 push**，本分支提交待发布控制者合并；并行批次亦在修改 index.html 与 assets，冲突由发布控制者合并解决，本分支自身门禁自洽。
- 分支上一提交前基线为 `origin/main` `fc83242`；样式清理提交 `0dbed6b`，本报告提交 sha 以 `git log` 为准。
