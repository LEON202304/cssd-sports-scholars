# 体育学人统一身份认证 V1（阶段验收）

## 设计边界

保留原有静态门户及公开数据库。账号中心路径为 `account/index.html`；现有首页、学者详情和数据库的「认领 · 纠错」入口由轻量适配层转入账号中心。V1 不隐藏或收费已有静态文件，不破坏公开访问。所有客户操作以 Supabase Auth 已验证身份与数据库 RPC 为准，网页按钮/会员标签均不是权限控制。

选择 **邮箱六位验证码（无密码）**，用户注册和登录均需要真实邮件验证。注册允许创建账号，登录不允许创建新账号。两份邮件模板均必须包含验证码；默认关闭配置，没有伪登录、伪提交和本地模拟账号。页面会话仅在内存；刷新、离开或关闭页面要求重新验证码登录。访问与刷新 Token 不写浏览器持久存储、不进入 URL、不记录到日志，刷新操作串行。未来多产品 SSO 与持久会话建议迁移独立认证域+BFF（HttpOnly/Secure/SameSite Cookie），而非将 Token 放进现有旧页面的 localStorage。

## 数据模型与授权

- Auth：`auth.users`，邮箱已验证方可访问 RPC。禁止自助设置角色。
- `cssd_scholar_catalog`：来源于仓库真实 `scholars-index.js`；档案 ID 主键，只由运营端导入。无可核对姓名或机构的记录不进入认领目录。
- `cssd_claim_requests`：认领、纠错、移除均创建真实数据库申请；记录已验证邮箱。用户撤回本人待审申请；管理员审核且禁止自审。
- `cssd_scholar_ownership`：每个学者档案最多一个已批准归属；认领通过与资料修改分离。纠错/移除审核通过不自动修改静态数据；需人工发布复核。
- `cssd_memberships`：普通、专业、机构三级；普通默认，无付费结算；管理员授权/降级/到期后服务端自动判断。
- `cssd_admins`：管理员须独立手动授权，不由前端、认证 metadata 或 email 域自动提升。
- `cssd_account_audit`：记录认领、撤回、审核与会员授权事件。后台日志需制定保留、导出、删除和隐私告知规范。
- 全部表开启 RLS、客户端直接表权限撤销；默认禁止匿名执行 RPC。公开 RPC 使用 SECURITY INVOKER；受保护实现位于不暴露的 cssd_private schema，使用空 search_path 和显式 schema。入口函数先检查已验证账号，管理员函数额外检查管理员表。数据库授权是最终裁定，JS 隐藏后台不作为授权依据。

## 部署前必备条件（在独立测试项目 / 独立分支执行）

1. 选择/创建专用 Supabase 开发项目；不要对不明确的数据库运行迁移。
2. 在 Auth 中启用 Email，保持邮箱确认开启。在 Magic Link/OTP 和 Confirm signup 两个邮件模板中使用 `{{ .Token }}` 六位验证码；设置短有效期、请求节流、生产 SMTP 与投递域名。验证邮件实际抵达。公开注册前设置适合的防滥用措施（验证码/限流、邮件配额）。
3. 按顺序应用 `supabase/migrations/20261229000100_unified_identity.sql` 、`20261229000200_auth_harden_rpc.sql`、`20261229000300_auth_indexes.sql`；用测试账号验证普通用户与管理员的权限隔离。
4. 从精确 Git commit 的真实索引导出目录批次：`python3 scripts/auth-export-catalog.py --revision FULL_COMMIT_SHA --output /tmp/cssd-catalog`。逐批在指定开发项目执行；保存导出报告；检查实际数据库数量与源记录一致、ID 不重用。后续数据同步发现机构/姓名变更应人工核验，不自动迁移所有权。
5. 管理员本人用真实邮箱注册并完成验证后，由系统负责人在受信任的 SQL 管理端确认其 UUID，再执行：
   `insert into public.cssd_admins(user_id) values ('已核验的账号UUID');`（禁止把任意邮箱或密钥作为前端管理员配置。）
6. 仅使用 Supabase **publishable key**（绝不能用 secret/service_role），运行 `python3 scripts/configure-auth.py --project-url https://PROJECT.supabase.co --publishable-key sb_publishable_... --enable`。脚本只为精确项目 origin 扩展 connect-src，账号页面 CSP 仍无 unsafe-inline/unsafe-eval。确认 EdgeOne 实际响应头允许项目连接且账号资源不长缓存；部署环境支持时强制 no-store。
7. 独立测试域/staging 上真实执行邮箱注册、登陆、退出、重复认领/跨账户访问拒绝、管理员审批、管理员禁止自审、会员授权/撤销/到期、公开资源与站内路由回归。不得在真实环境做未经许可的真实用户负面测试。
8. 只有运营负责人确认邮件、权限、隐私文案及回归验收后，才合并 main。先检查当前 main 变更并重新基线。勿在 auto/** 分支自动合并。

## 安全验收矩阵

- 匿名 RPC、直接表查询、写入、会员提升：拒绝。
- 已验证普通账号：只能读取自己的账号/申请、查询公开档案、提交本人申请、撤回本人待审申请。
- 用户尝试读取另一人的申请或管理权限、直接提交其他 user_id：拒绝。
- 同一学者的重复待审申请、多个批准所有权：唯一索引拦截。
- 管理员：允许查询审核队列，人工核验后审批；不可自审；不得直接靠 email domain 自动认可导师身份。
- 会员权益：服务端 `cssd_can('premium:read')` / `cssd_can('institution:use')` 实时查询，过期直接失效。后续私有资源 API 必须在服务端调用此权限校验，不允许将付费内容继续作为公开静态 JSON。
- 登录前端：无持久 Token；OTP、注册与登录错误不显示底层敏感错误详情；退出清理内存。旧站认领入口不再显示本地“已提交”伪成功。

## 回滚

只要尚未合并 main，线上站完全未改变。上线后如需回滚，先关闭账号配置及入口，恢复原有公共页面代码；保留数据库数据和审计记录（禁止为了回滚而直接删除用户/申请）。合并前保留上一发布版本 SHA。真实 Auth 测试完成前不得声明生产上线。
