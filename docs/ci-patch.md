# CI 门禁片段（可直接粘贴）

现状：PAT 缺少 `workflow` 权限，Agent 无法直接改 `.github/workflows/`。
已做的兼容方案：`scripts/cache-bust.mjs --check` 内部会串行执行 `scripts/check-asset-refs.cjs`，
而现有 workflow 已在跑 `node scripts/cache-bust.mjs --check`，因此**引用完整性检查已实际生效**
（实测：移走 `sports-scholars-data.b315b05d.js` → exit 1 并点名该文件）。

建议在 GitHub 网页端给 `.github/workflows/cache-bust-check.yml` 显式补一步，让日志更易读：

```yaml
      # 拦住「删了资产文件但没删 HTML 引用」：这类提交原本 CI 是绿的，线上却 404
      - name: Verify HTML local asset references exist
        run: node scripts/check-asset-refs.cjs
```

若希望把渲染门禁也放进 CI（需要 Playwright + Chromium，构建时间约 +90s）：

```yaml
      - name: Install Playwright Chromium
        run: npx --yes playwright@1.47.0 install --with-deps chromium

      - name: Render gate (4 viewports / 7 routes / modal / KPI)
        run: |
          python3 -m http.server 8811 &
          sleep 2
          python3 scripts/preflight_render.py --base http://localhost:8811/index.html
```

注意：
- CI 里 `preflight_render.py` 依赖 `playwright` Python 包与 `/usr/local/bin/chromium` 默认路径，
  在 ubuntu-latest 上需把 `--chromium` 指到 `~/.cache/ms-playwright/chromium-*/chrome-linux/chrome`。
- 提交任何 workflow 改动必须使用带 `workflow` scope 的令牌，或用网页端编辑。

---

## 阶段三补充（2026-12-25）：完整渲染门禁已写好，等待启用

不再需要「往现有 workflow 里补几步」的碎片方案。完整可用的 workflow 已放在
**`docs/ci/render-gate.yml`**（触发范围：`pull_request` + `push: main` + 手动；缓存 Playwright Chromium），
它串联的就是 `node scripts/preflight.mjs`（引用完整性 / 内容哈希 / HTML ≤200KB 预算 /
旧单体零引用 / 四视口七路由渲染验收）。

启用（任选其一）：

- **A. 网页端**：GitHub → Add file → Create new file → 路径填 `.github/workflows/render-gate.yml`，粘贴 `docs/ci/render-gate.yml` 全文 → Commit。
- **B. 带 `workflow` scope 的令牌**：

```bash
mkdir -p .github/workflows
git mv docs/ci/render-gate.yml .github/workflows/render-gate.yml
git commit -m "ci: 启用渲染门禁（PR + main push，缓存 Chromium）" && git push
```

启用前，同一套判据在本地一条命令即可跑完：

```bash
python3 -m http.server 8811 &
node scripts/preflight.mjs --base http://localhost:8811/index.html
```
