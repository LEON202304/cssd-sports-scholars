-- Separate narrowly scoped privileged implementation from public REST wrappers.
begin;
alter function public.cssd_can(text) set schema cssd_private;
alter function public.cssd_my_account() set schema cssd_private;
alter function public.cssd_find_scholars(text) set schema cssd_private;
alter function public.cssd_submit_claim(bigint,text,text) set schema cssd_private;
alter function public.cssd_withdraw_claim(uuid) set schema cssd_private;
alter function public.cssd_admin_claim_queue(text) set schema cssd_private;
alter function public.cssd_admin_review_claim(uuid,text,text) set schema cssd_private;
alter function public.cssd_admin_member_lookup(text) set schema cssd_private;
alter function public.cssd_admin_set_membership(uuid,text,timestamptz,text) set schema cssd_private;

-- The schema is NOT exposed in PostgREST. The user can only execute these nine
-- explicitly guarded implementations through invoker wrappers; helper functions
-- remain inaccessible and no table privileges are granted.
grant usage on schema cssd_private to authenticated;
revoke execute on all functions in schema cssd_private from public,anon,authenticated;
grant execute on function cssd_private.cssd_can(text),cssd_private.cssd_my_account(),cssd_private.cssd_find_scholars(text),
 cssd_private.cssd_submit_claim(bigint,text,text),cssd_private.cssd_withdraw_claim(uuid),cssd_private.cssd_admin_claim_queue(text),
 cssd_private.cssd_admin_review_claim(uuid,text,text),cssd_private.cssd_admin_member_lookup(text),
 cssd_private.cssd_admin_set_membership(uuid,text,timestamptz,text) to authenticated;

create function public.cssd_can(p_permission text) returns boolean
language sql stable security invoker set search_path='' as $$select cssd_private.cssd_can(p_permission)$$;
create function public.cssd_my_account() returns jsonb
language sql stable security invoker set search_path='' as $$select cssd_private.cssd_my_account()$$;
create function public.cssd_find_scholars(p_query text) returns table(scholar_id bigint,name text,institution text)
language sql stable security invoker set search_path='' as $$select * from cssd_private.cssd_find_scholars(p_query)$$;
create function public.cssd_submit_claim(p_scholar_id bigint,p_kind text,p_description text) returns uuid
language sql security invoker set search_path='' as $$select cssd_private.cssd_submit_claim(p_scholar_id,p_kind,p_description)$$;
create function public.cssd_withdraw_claim(p_request_id uuid) returns void
language sql security invoker set search_path='' as $$select cssd_private.cssd_withdraw_claim(p_request_id)$$;
create function public.cssd_admin_claim_queue(p_status text default 'pending') returns jsonb
language sql stable security invoker set search_path='' as $$select cssd_private.cssd_admin_claim_queue(p_status)$$;
create function public.cssd_admin_review_claim(p_request_id uuid,p_decision text,p_note text) returns void
language sql security invoker set search_path='' as $$select cssd_private.cssd_admin_review_claim(p_request_id,p_decision,p_note)$$;
create function public.cssd_admin_member_lookup(p_email text) returns jsonb
language sql stable security invoker set search_path='' as $$select cssd_private.cssd_admin_member_lookup(p_email)$$;
create function public.cssd_admin_set_membership(p_user_id uuid,p_tier text,p_expires_at timestamptz,p_reason text) returns void
language sql security invoker set search_path='' as $$select cssd_private.cssd_admin_set_membership(p_user_id,p_tier,p_expires_at,p_reason)$$;

revoke execute on function public.cssd_can(text),public.cssd_my_account(),public.cssd_find_scholars(text),
 public.cssd_submit_claim(bigint,text,text),public.cssd_withdraw_claim(uuid),public.cssd_admin_claim_queue(text),
 public.cssd_admin_review_claim(uuid,text,text),public.cssd_admin_member_lookup(text),
 public.cssd_admin_set_membership(uuid,text,timestamptz,text) from public,anon;
grant execute on function public.cssd_can(text),public.cssd_my_account(),public.cssd_find_scholars(text),
 public.cssd_submit_claim(bigint,text,text),public.cssd_withdraw_claim(uuid),public.cssd_admin_claim_queue(text),
 public.cssd_admin_review_claim(uuid,text,text),public.cssd_admin_member_lookup(text),
 public.cssd_admin_set_membership(uuid,text,timestamptz,text) to authenticated;
-- Explicitly deny direct access on the three server-only tables.
create policy cssd_catalog_no_direct on public.cssd_scholar_catalog for all to anon,authenticated using(false) with check(false);
create policy cssd_admins_no_direct on public.cssd_admins for all to anon,authenticated using(false) with check(false);
create policy cssd_audit_no_direct on public.cssd_account_audit for all to anon,authenticated using(false) with check(false);
-- Supabase's automatically installed event trigger must not be executable as public RPC.
do $$begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public,anon,authenticated';
  end if;
end$$;
notify pgrst,'reload schema';
commit;
