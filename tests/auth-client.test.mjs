import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccountClient,normalizeConfig,AuthError} from '../account/client.mjs';
const cfg={enabled:true,url:"https://auth-test.supabase.co",publishableKey:"sb_publishable_test_only"};
const account={email:"fixture@example.invalid",user_id:"fixture",tier:"free",is_admin:false};
const json=(value,status=200)=>new Response(value===undefined?null:JSON.stringify(value),{status});
function fixture(){
  let n=0,now=100000,revoked=false;const calls=[];
  const fetchFn=async (url,opts)=>{
    const body=opts.body?JSON.parse(opts.body):null;calls.push({url,body,headers:opts.headers,credentials:opts.credentials,cache:opts.cache});
    if(url.endsWith('/otp'))return json({});
    if(url.endsWith('/verify'))return body.token==='123456'?json({access_token:"temporary-access",refresh_token:"temporary-refresh",expires_in:60}):json({},400);
    if(url.includes('grant_type=refresh_token')){n++;return json({access_token:"refreshed-access",refresh_token:"rotated-refresh",expires_in:60});}
    if(url.includes('/logout')){revoked=true;return json(undefined,204);}
    if(url.includes('cssd_my_account'))return json(account);
    if(url.includes('cssd_admin'))return json({code:"42501"},403);
    return json(true);
  };
  let client=createAccountClient(cfg,{fetchFn,now:()=>now});
  return {client,calls,advance:(ms)=>{now+=ms;},refreshes:()=>n,revoked:()=>revoked};
}
test("disabled config fails closed, secret key rejected, origin constrained",()=>{
  assert.equal(normalizeConfig({enabled:false}),null);
  assert.throws(()=>createAccountClient({enabled:false}));
  assert.throws(()=>normalizeConfig({...cfg,publishableKey:"sb_secret_not_allowed"}));
  assert.throws(()=>normalizeConfig({...cfg,url:"https://auth-test.supabase.co.evil.invalid"}));
  assert.throws(()=>normalizeConfig({...cfg,url:"http://auth-test.supabase.co"}));
});
test("signup/login and invalid OTP do not create a session",async()=>{
  const {client,calls}=fixture();
  await client.requestOtp(" fixture@example.invalid ",true);
  await client.requestOtp("fixture@example.invalid",false);
  assert.equal(calls[0].body.create_user,true);assert.equal(calls[1].body.create_user,false);
  assert.equal(calls[0].headers.Authorization,undefined);
  await assert.rejects(client.verifyOtp("fixture@example.invalid","999999"),AuthError);
  assert.equal(client.isSignedIn(),false);
});
test("OTP verification calls audited RPC with bearer; anonymous calls denied",async()=>{
  const {client,calls}=fixture();
  await assert.rejects(client.rpc("cssd_my_account"),AuthError);
  assert.equal(calls.length,0);
  assert.equal((await client.verifyOtp("fixture@example.invalid","123456")).email,account.email);
  let auth=calls.at(-1);assert.equal(auth.headers.Authorization,"Bearer temporary-access");
  assert.equal(auth.credentials,"omit");assert.equal(auth.cache,"no-store");
  await assert.rejects(client.rpc("not_authorized"),AuthError);
  await assert.rejects(client.rpc("cssd_admin_claim_queue"),err=>err.status===403&&err.code==="42501");
});
test("concurrent RPC refresh is serialized and token rotated",async()=>{
  const f=fixture();await f.client.verifyOtp(account.email,"123456");
  f.advance(45000);
  await Promise.all([f.client.rpc("cssd_my_account"),f.client.rpc("cssd_my_account")]);
  assert.equal(f.refreshes(),1);
  assert.equal(f.calls.at(-1).headers.Authorization,"Bearer refreshed-access");
});
test("logout clears local session even after network failure",async()=>{
  const f=fixture();await f.client.verifyOtp(account.email,"123456");await f.client.signOut();
  assert.equal(f.revoked(),true);assert.equal(f.client.isSignedIn(),false);
  await assert.rejects(f.client.rpc("cssd_my_account"),AuthError);
  const g=createAccountClient(cfg,{fetchFn:async(url)=>url.includes('/verify')?json({access_token:"x",refresh_token:"y",expires_in:60}):url.includes('/logout')?json({},500):json(account)});
  await g.verifyOtp(account.email,"123456");await assert.rejects(g.signOut());assert.equal(g.isSignedIn(),false);
});
