// Supabase Auth REST + PostgREST RPC. Credentials are explicitly omitted from browser storage.
export class AuthError extends Error {
  constructor(message, status=0, code="") { super(message); this.name="AuthError"; this.status=status; this.code=code; }
}
export function normalizeConfig(config) {
  if (!config || !config.enabled) return null;
  const u = new URL(config.url);
  if (u.protocol !== "https:" || !/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname) || u.pathname !== "/" || u.username || u.password || u.search || u.hash || u.port) {
    throw new Error("Invalid authentication service origin");
  }
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey)) throw new Error("Expected a Supabase publishable key");
  return {url:u.origin,key:config.publishableKey};
}
export function createAccountClient(config,{fetchFn=globalThis.fetch,now=()=>Date.now()}={}) {
  const cfg=normalizeConfig(config);
  if (!cfg) throw new Error("Account service is not enabled");
  // This object is never written to cookies, localStorage, sessionStorage, logs or URL.
  let session=null, refreshing=null, epoch=0;
  async function call(path,{method="POST",body,token,query=""}={}) {
    const headers={apikey:cfg.key,Accept:"application/json"};
    if (body!==undefined) headers["Content-Type"]="application/json";
    if (token) headers.Authorization="Bearer "+token;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    try {
      const res=await fetchFn(cfg.url+path+query,{
        method,headers,body:body===undefined?undefined:JSON.stringify(body),
        credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:controller.signal
      });
      const txt=await res.text();
      let payload=null;
      if(txt){try{payload=JSON.parse(txt);}catch{if(res.ok)throw new AuthError("服务响应格式异常",res.status);}}
      if(!res.ok)throw new AuthError("认证或数据库服务请求失败",res.status,String(payload?.error_code||payload?.code||""));
      return payload;
    } catch(e) {
      if(e instanceof AuthError)throw e;
      throw new AuthError("暂时无法连接认证服务，请稍后重试");
    } finally {clearTimeout(timer);}
  }
  function acceptSession(data,expectedEpoch) {
    if(expectedEpoch!==epoch)throw new AuthError("当前登录操作已取消",401);
    if(typeof data?.access_token!=="string"||typeof data?.refresh_token!=="string"||!Number.isFinite(Number(data.expires_in))||Number(data.expires_in)<=0) {
      throw new AuthError("身份认证服务未返回有效会话",401);
    }
    session={access:data.access_token,refresh:data.refresh_token,expires:now()+Number(data.expires_in)*1000};
  }
  function clear() { epoch++;session=null;refreshing=null; }
  async function access() {
    if(!session)throw new AuthError("请先登录",401);
    if(session.expires-now()>30000)return session.access;
    if(!refreshing) {
      const e=epoch,refresh=session.refresh;
      const task=(async()=>{try{
        const data=await call("/auth/v1/token",{query:"?grant_type=refresh_token",body:{refresh_token:refresh}});
        acceptSession(data,e);return session.access;
      }catch(err){if(e===epoch)clear();throw err;}})();
      refreshing=task;
      task.finally(()=>{if(refreshing===task)refreshing=null;}).catch(()=>{});
    }
    return refreshing;
  }
  return {
    async requestOtp(email,register=false) {
      const e=String(email).trim().toLowerCase();
      if(e.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))throw new AuthError("请输入有效邮箱",400);
      await call("/auth/v1/otp",{body:{email:e,create_user:register===true}});
    },
    async verifyOtp(email,code) {
      const e=String(email).trim().toLowerCase(), t=String(code).trim();
      if(!/^\d{6}$/.test(t))throw new AuthError("请输入六位验证码",400);
      clear();const current=epoch;
      const result=await call("/auth/v1/verify",{body:{type:"email",email:e,token:t}});
      acceptSession(result,current);
      // Authenticated RPC validates the code-confirmed user against auth.users.
      try{return await this.rpc("cssd_my_account",{});}catch(err){clear();throw err;}
    },
    async rpc(name,args={}) {
      if(!/^cssd_[a-z_]+$/.test(name))throw new AuthError("Invalid RPC");
      const token=await access();
      try{return await call("/rest/v1/rpc/"+name,{body:args,token});}
      catch(e){if(e.status===401)clear();throw e;}
    },
    async signOut() {
      const token=session?.access;clear();
      if(token)await call("/auth/v1/logout",{query:"?scope=local",token});
    },
    clear,
    isSignedIn:()=>!!session
  };
}
