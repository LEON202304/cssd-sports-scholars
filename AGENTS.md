# 给所有代理与协作者：首页结构已变更（2026-12-27 起，PR #88）

**改任何页面之前先读本文件。动手前先 `git pull`。**

| 文件 | 是什么 | 怎么改 |
|---|---|---|
| `db.html` | 完整数据库应用（原 `index.html`）：学者库、院校、期刊、立项、动态、主题层等 | 直接编辑。以前说“改 index.html”的事项，现在一律改这里 |
| `index.html` | 轻量静态首页，**自动生成，禁止手改** | 改 `scripts/build-home.py`（结构/内容）或 `assets/css/home-editorial.css`（样式），再运行生成脚本 |
| `assets/js/home-consent.js` | 首页告知条 | 直接编辑 |

```bash
python3 scripts/build-home.py           # 生成 index.html
python3 scripts/build-home.py --check   # 校验 index.html 与生成结果一致（CI 同款）
```

## 提交方式（main 可直接推送，保护规则已于 2026-12-29 停用）
各工具可以直接推送 main。**推送 main 不会立即更新主站**：主站只从 `release` 分支构建，`publish-release.yml` 每天北京时间 08:00、13:00、20:00 后把 main 集中同步过去（EdgeOne 免费版每月构建时长有限）。急用时手动运行 `gh workflow run publish-release.yml`，不要直接推送 `release`。GitHub Pages 镜像仍随 main 更新，可用来核对。`home` 与 `check` 仍会在每次推送后运行，只提醒，不拦截。

推送前：
1. `git fetch origin && git rebase origin/main`。`db.html` 冲突时以 main 的加载规则（规则 11、12）为准，只补回自己的改动。
2. `python3 scripts/build-home.py && python3 scripts/build-site-theme.py`，有变化就一并提交。
3. `python3 scripts/build-home.py --check && python3 scripts/build-site-theme.py --check && node scripts/cache-bust.mjs --check`，三项都通过再推送。

- 不要强推 main：会抹掉其他工具已上线的改动。推送被拒说明 main 有新提交，重新变基即可。
- 推送后检查变红，由推送方尽快修复。
- 一批只做一件事，尽快推送。页面批次不要改每日数据文件（`latest_papers.json`、`*-snapshot.json`、`daily-dynamics.json`），也不要手改 `index.html`。
- 可选：推送 `auto/<批次名>` 分支，检查通过后由 `auto-pr.yml` 自动合并上线。
- 部署密钥只供每日更新使用。

## 规则
1. 不要直接编辑 `index.html`：每日自动任务会重新生成并覆盖手改内容。
2. 改了首页数据源（`data/stats.json`、`wechat-articles.json`、`nssf2026.html`、`curated-dynamics.json`、`news-snapshot.json`、`xuejie-snapshot.json`、`db.html` 中的院校源流卡片）后，重新生成并一起提交。
3. 首页保持轻量：不要引入学者分片、`assets/theme/editorial.*` 或补丁脚本。
4. `assets/theme/editorial.*` 只服务 `db.html`；改名换哈希时同步改 `db.html` 的引用。
5. 旧深链（`/#view`、`/?q=`、`/?scholar=`）由首页自动转到 `db.html`，不要删掉那段跳转脚本。
6. 文档与脚本里历史遗留的“index.html”（拆包、预算、加载链、渲染门禁）均指现在的 `db.html`。

7. 首页短标题在 `data/home-titles.json`，学脉在 `data/home-lineage.json`，人物志右侧缩略图由文章封面自动生成到 `assets/wechat/thumb/`（完整封面，不裁切）。人物志新文章由每日任务中的 `scripts/sync-rwz.py` 从公众号合集同步（只收比现有最新一篇更新的），首页按日期自动排位。生成依赖 `pip install fonttools brotli pillow`。
8. 首页顶部“全部栏目”由 `data/home-menu.json` 生成；db.html 导航增删栏目时要同步更新。改 `db-deeplinks.js` 时递增 db.html 里的 `?v=`。

9. 子页面与首页共用顶部栏和主题：`assets/js/site-header.js`（由首页顶部栏生成，勿手改，模板在 `scripts/site-header.template.js`）和 `assets/css/site-editorial.css`。改了首页顶部、主题样式，或重新生成 `scholar/`、`institution/` 页面后，运行 `python3 scripts/build-site-theme.py`（页面新增汉字时加 `--font`）。青绿色与大圆角由 `site-header.js` 在运行时统一换成首页配色。
10. 人物志“全部篇目”指向公众号“体育学人前沿”的人物志合集（`build-home.py` 里的 `ALBUM`）。
11. db.html 的加载规则（防止旧界面闪现）：`#db-boot-gate` 在目标栏目渲染完成前不显示正文；样式表一律普通阻塞加载，不要再用 `media="print" onload` 异步挂载；`vw-home` 是旧首页，站内“首页”一律链接到 `./`。
12. 文件名不带哈希的 JS/CSS 在 EdgeOne 上缓存一年，改动后必须运行 `python3 scripts/build-site-theme.py`，由它更新 db.html 里的 `?v=`。
13. 会议日历是独立栏目 `#vw-confcal`（`db.html#confcal`），由 `enhanced-scholars.js` 挂载，不要再放回 `vw-home`。站内不要新增指向 `db.html#home` 的链接；统计口径说明在新首页 `./#scope`。
14. 学者检索统一走 `cssdSearchRank`（`sports-univ-catalog.<hash>.js`）：姓名只认完整姓名，拼音、首字母由表内逐字生成。拼音表由 `scripts/build-pinyin.py` 生成，新增学者后可用 `python3 scripts/build-pinyin.py --check` 查缺字；多音字姓氏改脚本里的 `SURNAME`。海外华人、港澳台名录用同一套规则（`cssdSearchPool`，各查各的姓名表），繁体按同一脚本生成的 `CSSD_T2S_TABLE` 转简体后比对；不要在名录脚本里另写包含匹配。`assets/js/` 下带指纹的文件改动后需手动改名（内容 sha256 前 8 位）并更新 `db.html` 引用。
