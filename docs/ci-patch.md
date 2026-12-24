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
