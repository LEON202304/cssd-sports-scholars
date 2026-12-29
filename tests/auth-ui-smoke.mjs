// Local browser integration test. No real email, user or API traffic. Mock server only.
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(new URL("..",import.meta.url).pathname);
const mockOrigin="https://fixture-auth-test-invalid.supabase.co";
const key="sb_publishable_local_test_only";
let mockEnabled=false;
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  if(u.pathname==="/assets/logo/emblem-192.png"||u.pathname==="/favicon.ico"){try{const d=fs.readFileSync(path.join(root,u.pathname));res.setHeader("Content-Type",u.pathname.endsWith(".png")?"image/png":"image/x-icon");return res.end(d);}catch{res.writeHead(404);return res.end();}}
  if(!u.pathname.startsWith("/account/")){res.writeHead(404);return res.end();}
  const file=path.join(root,u.pathname);if(!file.startsWith(root+"/account/")){res.writeHead(403);return res.end();}
  try{
    let data=fs.readFileSync(file,"utf8");
    if(file.endsWith("index.html"))data=data.replace(/https:\/\/[a-z0-9-]+\.supabase\.co/g,mockOrigin);
    if(file.endsWith("config.js"))data="export const AUTH_CONFIG="+JSON.stringify({enabled:mockEnabled,url:mockOrigin,publishableKey:key})+";";
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Content-Type",file.endsWith(".html")?"text/html; charset=utf-8":file.endsWith(".css")?"text/css":"application/javascript");
    res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const url="http://127.0.0.1:"+server.address().port+"/account/index.html";
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:["--no-sandbox"]});
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let claims=[],admin=false,requests=[];
  const record={scholar_id:1,name:"测试档案",institution:"测试机构"};
  const acct=()=>({user_id:"test-user",email:"fixture@example.invalid",created_at:"2026-12-29T00:00:00Z",tier:"free",expires_at:null,is_admin:admin,permissions:{premium_read:false,institution_use:false},ownership:[],claims});
  await page.route(mockOrigin+"/**",async route=>{
    const req=route.request();const p=new URL(req.url()).pathname;const body=req.method()==="POST"?req.postDataJSON():{};
    requests.push({p,body});
    const headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"apikey,authorization,content-type","content-type":"application/json"};
    if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
    let payload={};
    if(p.endsWith("/verify"))payload={access_token:"fixture-access",refresh_token:"fixture-refresh",expires_in:3600};
    else if(p.endsWith("cssd_my_account"))payload=acct();
    else if(p.endsWith("cssd_find_scholars"))payload=[record];
    else if(p.endsWith("cssd_submit_claim")){claims=[{...record,id:"claim-test",kind:body.p_kind,status:"pending",created_at:"2026-12-29T00:00:00Z"}];payload="claim-test";}
    else if(p.endsWith("cssd_withdraw_claim")){claims=claims.map(r=>({...r,status:"withdrawn"}));payload=null;}
    else if(p.endsWith("cssd_admin_claim_queue"))payload=admin?[{...record,id:"admin-test",kind:"claim",verified_email:"claimant@example.invalid",description:"测试用认领依据，不发送外部请求。",created_at:"2026-12-29T00:00:00Z"}]:[];
    else if(p.endsWith("cssd_admin_member_lookup"))payload={user_id:"target-user",email:"target@example.invalid",tier:"free",expires_at:null};
    else if(p.endsWith("cssd_admin_review_claim")||p.endsWith("cssd_admin_set_membership"))payload=null;
    else if(p.endsWith("/logout"))return route.fulfill({status:204,headers});
    await route.fulfill({status:200,headers,body:JSON.stringify(payload)});
  });
  await page.goto(url);
  await page.getByRole("heading",{name:"账号服务暂未启用"}).waitFor();
  assert.equal(requests.length,0);
  mockEnabled=true;await page.reload();
  await page.getByRole("button",{name:"注册",exact:true}).click();
  await page.locator("#email").fill("fixture@example.invalid");
  await page.getByRole("button",{name:"发送验证码",exact:true}).click();
  await page.locator("#otp").fill("123456");
  await page.getByRole("button",{name:"验证并进入账号"}).click();
  await page.locator("#dashboard").waitFor({state:"visible"});
  assert.equal(await page.locator("#admin-panel").isVisible(),false);
  await page.locator("#scholar-query").fill("测试");
  await page.getByRole("button",{name:"查询",exact:true}).click();
  await page.getByRole("button",{name:"选择",exact:true}).click();
  await page.locator("#claim-note").fill("测试申请内容，不实际发送邮件或使用真实用户。");
  await page.locator("#claim-consent").check();
  await page.getByRole("button",{name:"提交审核",exact:true}).click();
  await page.getByText("待审核 ·",{exact:false}).waitFor();
  assert.match(await page.locator("#global-status").textContent(),/claim-test/);
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:"撤回",exact:true}).click();
  await page.getByText("已撤回 ·",{exact:false}).waitFor();
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).length+Object.keys(sessionStorage).length),0);
  await page.screenshot({path:process.env.QA_DIR?path.join(process.env.QA_DIR,"auth-desktop.png"):"/tmp/cssd-auth-desktop.png",fullPage:true});
  await page.getByRole("button",{name:"退出登录",exact:true}).click();
  await page.locator("#auth-panel").waitFor({state:"visible"});
  admin=true;
  await page.locator("#email").fill("fixture@example.invalid");
  await page.getByRole("button",{name:"发送验证码",exact:true}).click();
  await page.locator("#otp").fill("123456");
  await page.getByRole("button",{name:"验证并进入账号"}).click();
  await page.locator("#admin-panel").waitFor({state:"visible"});
  await page.getByRole("button",{name:"刷新待审核申请",exact:true}).click();
  await page.getByRole("button",{name:"审核",exact:true}).click();
  await page.locator("#review-note").fill("测试核验说明，测试不持久化。");
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:"提交审核决定",exact:true}).click();
  await page.getByText("审核决定已记录。",{exact:true}).waitFor();
  await page.locator("#member-email").fill("target@example.invalid");
  await page.getByRole("button",{name:"查找用户",exact:true}).click();
  await page.locator("#membership-tier").selectOption("professional");
  await page.locator("#membership-expiry").fill("2099-01-01");
  await page.locator("#membership-reason").fill("测试会员授权，测试不持久化。");
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:"确认授权",exact:true}).click();
  await page.getByText("会员授权已更新并写入审计日志。",{exact:true}).waitFor();
  assert.ok(requests.some(x=>x.p.endsWith("cssd_admin_set_membership")&&x.body.p_tier==="professional"));
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.screenshot({path:process.env.QA_DIR?path.join(process.env.QA_DIR,"auth-mobile.png"):"/tmp/cssd-auth-mobile.png",fullPage:true});
  assert.deepEqual(errors,[]);
  console.log("PASS: mocked registration, login, claim, withdraw, logout, admin review, membership, mobile; zero persistent token storage");
}finally{await browser.close();server.close();}
