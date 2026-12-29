import { AUTH_CONFIG } from "./config.js";
import { createAccountClient, AuthError } from "./client.mjs";
const el=id=>document.getElementById(id);
const show=(id,v=true)=>{el(id).hidden=!v;};
const tierName={free:"普通用户",professional:"专业会员",institution:"机构会员"};
const kindName={claim:"档案认领",correct:"信息纠错",remove:"移除申请"};
const statusName={pending:"待审核",approved:"已通过",rejected:"已退回",withdrawn:"已撤回"};
const incoming=new URLSearchParams(location.search);
const rawScholar=incoming.get("scholar")||"";
const initialScholar=/^[1-9]\d{0,12}$/.test(rawScholar)?rawScholar:"";
let client, mode="login", pendingEmail="", selected=null, current=null, review=null, targetMember=null, sentAt=0;
const date=v=>{if(!v)return "未设置";const d=new Date(v);return Number.isNaN(d.valueOf())?"未设置":new Intl.DateTimeFormat("zh-CN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Shanghai"}).format(d);};
function status(message="",type="") {
  const n=el("global-status");n.textContent=message;n.className="status"+(type?" "+type:"");n.hidden=!message;
  if(message && type==="error")n.scrollIntoView({behavior:"auto",block:"nearest"});
}
function errorMessage(err,context="") {
  if(err?.status===429)return "操作过于频繁，请稍后再试。";
  if(context==="otp")return "暂时未能验证邮箱，请检查验证码、有效期及邮箱地址后重试。";
  if(err?.status===403||err?.code==="42501")return "当前账号没有此操作权限，或账号需要重新验证。";
  if(err?.code==="23505")return "该档案已有相同待审核申请或已被认领，请核对后再试。";
  if(err?.status===400||err?.code==="22023")return "提交内容不符合要求，或该记录当前不可操作。请核对后重试。";
  return "操作未完成，请检查连接后重试。";
}
function resetAccount() {
  current=null;selected=null;review=null;targetMember=null;
  show("dashboard",false);show("admin-panel",false);show("review-panel",false);show("membership-form",false);
  ["my-claims","owned-list","scholar-results","admin-queue"].forEach(id=>el(id).replaceChildren());
  ["claim-form","review-form","membership-form","member-search","search-form"].forEach(id=>el(id).reset());
  show("claim-form",false);show("code-form",false);show("email-form");show("auth-panel");
  el("email").value="";el("otp").value="";pendingEmail="";
}
async function busy(button,fn,context="") {
  button.disabled=true;
  try{await fn();}
  catch(e){
    if(client&&!client.isSignedIn()&&!el("dashboard").hidden){resetAccount();status("登录会话已失效，请重新验证邮箱。","error");}
    else status(errorMessage(e,context),"error");
  }finally{button.disabled=false;}
}
function modeSet(value) {
  mode=value;pendingEmail="";show("email-form");show("code-form",false);
  el("login-mode").setAttribute("aria-pressed",String(value==="login"));
  el("register-mode").setAttribute("aria-pressed",String(value==="register"));
  el("auth-heading").textContent=value==="register"?"创建账号 · 验证邮箱":"邮箱验证码登录";
  el("otp").value="";status();
}
function row(parent,title,description,detail,action,click) {
  const wrap=document.createElement("div");wrap.className="record";
  const main=document.createElement("div");main.className="record-body";
  const st=document.createElement("strong");st.textContent=title;main.append(st);
  if(description){const p=document.createElement("p");p.textContent=description;main.append(p);}
  if(detail){const p=document.createElement("p");p.className="record-detail";p.textContent=detail;main.append(p);}
  wrap.append(main);
  if(action){const b=document.createElement("button");b.type="button";b.className="button secondary";b.textContent=action;b.addEventListener("click",()=>busy(b,click));wrap.append(b);}
  parent.append(wrap);
}
function empty(parent,message){const p=document.createElement("p");p.className="muted";p.textContent=message;parent.append(p);}
function renderAccount(account) {
  if(!account||!account.user_id||!account.email||!Object.hasOwn(tierName,account.tier))throw new AuthError("Invalid account data");
  current=account;show("auth-panel",false);show("dashboard");
  el("account-email").textContent=account.email;el("account-created").textContent="注册于 "+date(account.created_at);
  el("tier").textContent=tierName[account.tier];el("tier-expiry").textContent=account.expires_at?"有效期至 "+date(account.expires_at):"普通账号";
  const perm=el("permissions");perm.replaceChildren();
  ["公开学术资源：可访问","个人申请管理：可使用",account.permissions?.premium_read?"专业会员权限：已授权":"专业会员权限：未授权",account.permissions?.institution_use?"机构权限：已授权":"机构权限：未授权"].forEach(item=>{const l=document.createElement("li");l.textContent=item;perm.append(l);});
  const owned=el("owned-list");owned.replaceChildren();
  for(const r of account.ownership||[])row(owned,r.name,r.institution+" · 档案 "+r.scholar_id);
  if(!owned.children.length)empty(owned,"尚未认领学者档案。");
  const mine=el("my-claims");mine.replaceChildren();
  for(const r of account.claims||[]){
    row(mine,r.name+" · "+(kindName[r.kind]||r.kind),
      (statusName[r.status]||r.status)+" · "+date(r.created_at),
      r.review_note?"审核说明："+r.review_note:"",
      r.status==="pending"?"撤回":null,
      async()=>{if(!confirm("确认撤回本条申请？"))return;await client.rpc("cssd_withdraw_claim",{p_request_id:r.id});await reloadAccount();status("申请已撤回。","success");});
  }
  if(!mine.children.length)empty(mine,"暂无申请记录。");
  show("admin-panel",account.is_admin===true);
  if(account.is_admin!==true){el("admin-queue").replaceChildren();show("review-panel",false);show("membership-form",false);}
}
async function reloadAccount(){renderAccount(await client.rpc("cssd_my_account",{}));}
async function searchScholars(q) {
  const box=el("scholar-results");box.replaceChildren();selected=null;show("claim-form",false);
  const rows=await client.rpc("cssd_find_scholars",{p_query:q});
  if(!Array.isArray(rows))throw new AuthError("Invalid scholar results");
  for(const r of rows)row(box,r.name,r.institution+" · 档案 "+r.scholar_id,"","选择",async()=>{
    selected=r;el("selected-scholar").textContent=r.name+" · "+r.institution+"（档案 "+r.scholar_id+"）";
    show("claim-form");el("claim-kind").focus();
  });
  if(!box.children.length)empty(box,"没有匹配的学者档案。请检查姓名或档案 ID。");
}
async function loadQueue() {
  const out=el("admin-queue");out.replaceChildren();show("review-panel",false);review=null;
  const rows=await client.rpc("cssd_admin_claim_queue",{p_status:"pending"});
  if(!Array.isArray(rows))throw new AuthError("Invalid review queue");
  for(const r of rows)row(out,r.name+" · "+kindName[r.kind],r.institution+" · "+r.verified_email+" · "+date(r.created_at),r.description,"审核",async()=>{
    review=r;el("review-title").textContent="审核："+r.name+" · "+r.verified_email;el("review-form").reset();show("review-panel");el("review-note").focus();
  });
  if(!out.children.length)empty(out,"暂无待审核申请。");
}
function boot(){
  if(!AUTH_CONFIG.enabled){show("unavailable");return;}
  try{client=createAccountClient(AUTH_CONFIG);}
  catch{show("unavailable");status("认证配置尚未正确设置。","error");return;}
  show("auth-panel");if(initialScholar||incoming.get("intent")==="claim")modeSet("register");
  el("login-mode").onclick=()=>modeSet("login");el("register-mode").onclick=()=>modeSet("register");
  el("email-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("send-code"),async()=>{
    const email=el("email").value.trim().toLowerCase();
    // A generic response avoids revealing whether the address exists in this UI.
    try{await client.requestOtp(email,mode==="register");}catch(e){if(e.status!==400&&e.status!==422)throw e;}
    pendingEmail=email;sentAt=Date.now();el("code-info").textContent="如果该邮箱符合本次操作条件，验证码将发送至 "+email+"。";
    show("email-form",false);show("code-form");el("otp").focus();status("请查收邮箱验证码。");
  });});
  el("back-email").onclick=()=>{show("email-form");show("code-form",false);pendingEmail="";el("otp").value="";el("email").focus();status();};
  el("resend").onclick=()=>busy(el("resend"),async()=>{
    if(Date.now()-sentAt<60000){status("请至少等待 60 秒再发送验证码。");return;}
    if(!pendingEmail)return;
    try{await client.requestOtp(pendingEmail,mode==="register");}catch(e){if(e.status!==400&&e.status!==422)throw e;}
    sentAt=Date.now();status("请查收邮箱验证码。");
  });
  el("code-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("verify-code"),async()=>{
    if(!pendingEmail)return;const account=await client.verifyOtp(pendingEmail,el("otp").value);
    el("otp").value="";el("email").value="";pendingEmail="";renderAccount(account);status("邮箱验证成功。","success");
    if(initialScholar){el("scholar-query").value=initialScholar;await searchScholars(initialScholar);}
  },"otp");});
  el("logout").onclick=()=>busy(el("logout"),async()=>{
    let failed=false;try{await client.signOut();}catch{failed=true;}
    resetAccount();status(failed?"本地会话已清除；服务端退出请求未确认。":"已退出登录。",failed?"error":"success");
  });
  el("search-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("search-button"),async()=>{await searchScholars(el("scholar-query").value.trim());status();});});
  el("claim-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("submit-claim"),async()=>{
    if(!selected||!el("claim-consent").checked)return;
    const id=await client.rpc("cssd_submit_claim",{p_scholar_id:selected.scholar_id,p_kind:el("claim-kind").value,p_description:el("claim-note").value.trim()});
    if(typeof id!=="string"||!id)throw new AuthError("Invalid submit response");
    el("claim-form").reset();selected=null;show("claim-form",false);status("已提交至服务端审核队列。申请编号："+id,"success");
    await reloadAccount();
  });});
  el("load-queue").onclick=()=>busy(el("load-queue"),async()=>{await loadQueue();status();});
  el("review-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("review-submit"),async()=>{
    if(!review)return;if(!confirm("确认提交本条审核决定？"))return;
    await client.rpc("cssd_admin_review_claim",{p_request_id:review.id,p_decision:el("decision").value,p_note:el("review-note").value.trim()});
    el("review-form").reset();await loadQueue();status("审核决定已记录。","success");
  });});
  el("member-search").addEventListener("submit",ev=>{ev.preventDefault();busy(el("member-search-btn"),async()=>{
    targetMember=null;show("membership-form",false);
    const r=await client.rpc("cssd_admin_member_lookup",{p_email:el("member-email").value.trim()});
    if(!r){status("没有找到已验证的账号。");return;}
    targetMember=r;el("member-target").textContent=r.email+" · 当前 "+tierName[r.tier]+(r.expires_at?" · "+date(r.expires_at):"");
    el("membership-tier").value=r.tier;el("membership-reason").value="";el("membership-expiry").value="";
    show("membership-form");updateExpiry();status();
  });});
  function updateExpiry(){const active=el("membership-tier").value!=="free";show("expiry-group",active);el("membership-expiry").required=active;}
  el("membership-tier").onchange=updateExpiry;
  el("membership-form").addEventListener("submit",ev=>{ev.preventDefault();busy(el("membership-submit"),async()=>{
    if(!targetMember)return;const t=el("membership-tier").value;
    const expiry=t==="free"?null:new Date(el("membership-expiry").value+"T23:59:59+08:00").toISOString();
    if(!confirm("确认更新 "+targetMember.email+" 的会员权限？"))return;
    await client.rpc("cssd_admin_set_membership",{p_user_id:targetMember.user_id,p_tier:t,p_expires_at:expiry,p_reason:el("membership-reason").value.trim()});
    el("membership-form").reset();show("membership-form",false);targetMember=null;status("会员授权已更新并写入审计日志。","success");
    await reloadAccount();
  });});
  // Clear secrets when this document is put into the browser's back/forward cache.
  addEventListener("pagehide",()=>{client.clear();resetAccount();});
  addEventListener("pageshow",ev=>{if(ev.persisted){client.clear();resetAccount();status("请重新验证邮箱。");}});
}
boot();
