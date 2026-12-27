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

## 规则
1. 不要直接编辑 `index.html`：每日自动任务会重新生成并覆盖手改内容。
2. 改了首页数据源（`data/stats.json`、`wechat-articles.json`、`nssf2026.html`、`curated-dynamics.json`、`news-snapshot.json`、`xuejie-snapshot.json`、`db.html` 中的院校源流卡片）后，重新生成并一起提交。
3. 首页保持轻量：不要引入学者分片、`assets/theme/editorial.*` 或补丁脚本。
4. `assets/theme/editorial.*` 只服务 `db.html`；改名换哈希时同步改 `db.html` 的引用。
5. 旧深链（`/#view`、`/?q=`、`/?scholar=`）由首页自动转到 `db.html`，不要删掉那段跳转脚本。
6. 文档与脚本里历史遗留的“index.html”（拆包、预算、加载链、渲染门禁）均指现在的 `db.html`。

7. 首页短标题在 `data/home-titles.json`，学脉在 `data/home-lineage.json`，人物志右侧缩略图由文章封面自动生成到 `assets/wechat/thumb/`（完整封面，不裁切）。生成依赖 `pip install fonttools brotli pillow`。
8. 首页顶部“全部栏目”由 `data/home-menu.json` 生成；db.html 导航增删栏目时要同步更新。改 `db-deeplinks.js` 时递增 db.html 里的 `?v=`。
