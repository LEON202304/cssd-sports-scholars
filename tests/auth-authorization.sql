-- Run ONLY on the designated empty development project. Fixtures roll back.
begin;
do $$
begin
  if has_function_privilege('anon','public.cssd_my_account()','EXECUTE')
    or has_function_privilege('anon','public.cssd_admin_set_membership(uuid,text,timestamptz,text)','EXECUTE')
    or has_table_privilege('authenticated','public.cssd_memberships','INSERT')
    or has_table_privilege('authenticated','public.cssd_claim_requests','SELECT')
    or (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
         where n.nspname='public' and c.relname in ('cssd_scholar_catalog','cssd_admins','cssd_memberships','cssd_claim_requests','cssd_scholar_ownership','cssd_account_audit') and c.relrowsecurity) <> 6
  then raise exception 'ACL or RLS test failed'; end if;
end $$;
insert into auth.users(id,email,email_confirmed_at,created_at,updated_at,aud,role) values
('00000000-0000-4000-a000-000000000001','auth-fixture-a@example.invalid',now(),now(),now(),'authenticated','authenticated'),
('00000000-0000-4000-a000-000000000002','auth-fixture-b@example.invalid',now(),now(),now(),'authenticated','authenticated'),
('00000000-0000-4000-a000-000000000003','auth-fixture-admin@example.invalid',now(),now(),now(),'authenticated','authenticated');
insert into public.cssd_scholar_catalog(scholar_id,name,institution,source_revision) values
(999999999001,'测试档案（事务回滚）','测试机构','fixture');
insert into public.cssd_admins(user_id) values('00000000-0000-4000-a000-000000000003');
set local role authenticated;
do $$
declare a uuid:='00000000-0000-4000-a000-000000000001';
        b uuid:='00000000-0000-4000-a000-000000000002';
        adm uuid:='00000000-0000-4000-a000-000000000003';
        req_a uuid; req_b uuid; req_admin uuid; acct jsonb;
begin
  perform set_config('request.jwt.claim.sub',a::text,true);
  if not public.cssd_can('account:use') or public.cssd_can('premium:read') or public.cssd_can('admin:manage') then raise exception 'default guest/member permissions failed'; end if;
  begin perform public.cssd_admin_claim_queue('pending');raise exception 'ordinary user admin access allowed'; exception when insufficient_privilege then null;end;
  begin perform public.cssd_admin_set_membership(a,'professional',now()+interval '1 day','unauthorized');raise exception 'self upgrade allowed'; exception when insufficient_privilege then null;end;
  begin perform * from public.cssd_claim_requests;raise exception 'direct table read allowed';exception when insufficient_privilege then null;end;
  req_a:=public.cssd_submit_claim(999999999001,'claim','测试认领 A，必须事务回滚。');
  begin perform public.cssd_submit_claim(999999999001,'claim','测试重复认领 A，必须拒绝。');raise exception 'duplicate accepted';exception when unique_violation then null;end;
  perform set_config('request.jwt.claim.sub',b::text,true);
  if jsonb_array_length(public.cssd_my_account()->'claims')<>0 then raise exception 'cross-account claim data leaked';end if;
  begin perform public.cssd_withdraw_claim(req_a);raise exception 'cross-account withdrawal allowed';exception when insufficient_privilege then null;end;
  req_b:=public.cssd_submit_claim(999999999001,'claim','测试认领 B，必须事务回滚。');
  perform set_config('request.jwt.claim.sub',adm::text,true);
  if not public.cssd_can('admin:manage') then raise exception 'admin grant missing';end if;
  req_admin:=public.cssd_submit_claim(999999999001,'correct','测试管理员本人纠错申请。');
  begin perform public.cssd_admin_review_claim(req_admin,'approved','自审应该被拒绝');raise exception 'self review allowed';exception when insufficient_privilege then null;end;
  perform public.cssd_admin_review_claim(req_a,'approved','测试审核依据，事务回滚');
  begin perform public.cssd_admin_review_claim(req_b,'approved','测试重复认领审核');raise exception 'duplicate ownership accepted';exception when unique_violation then null;end;
  perform public.cssd_admin_review_claim(req_b,'rejected','测试第二申请退回');
  perform public.cssd_admin_set_membership(a,'professional',now()+interval '1 day','测试会员授权');
  perform set_config('request.jwt.claim.sub',a::text,true);
  acct:=public.cssd_my_account();
  if acct->>'tier'<>'professional' or not public.cssd_can('premium:read') or jsonb_array_length(acct->'ownership')<>1 then raise exception 'membership or ownership not reflected';end if;
  perform set_config('request.jwt.claim.sub',adm::text,true);
  perform public.cssd_admin_set_membership(a,'free',null,'测试撤销授权');
  perform set_config('request.jwt.claim.sub',a::text,true);
  if public.cssd_can('premium:read') or public.cssd_my_account()->>'tier'<>'free' then raise exception 'revoked membership retained';end if;
end $$;
reset role;
-- Simulate time passing in controlled fixture, not a production membership.
update public.cssd_memberships set tier='professional',expires_at=now()-interval '1 second'
 where user_id='00000000-0000-4000-a000-000000000001';
set local role authenticated;
do $$begin
 perform set_config('request.jwt.claim.sub','00000000-0000-4000-a000-000000000001',true);
 if public.cssd_can('premium:read') or public.cssd_my_account()->>'tier'<>'free' then
  raise exception 'expired membership retained';
 end if;
end$$;
reset role;
rollback;
select 'PASS: ACL, RLS, cross-account, admin/self review, duplicate ownership, grants/revocation/expiry; fixtures rolled back' as result;
