-- Sports Scholars / unified identity v1. Apply to a dedicated Supabase project.
-- No auth.users schema changes; no service_role credentials in the web client.
begin;

create schema if not exists cssd_private;
revoke all on schema cssd_private from public, anon, authenticated;

create table public.cssd_scholar_catalog (
  scholar_id bigint primary key check (scholar_id > 0),
  name text not null check (length(name) between 1 and 200),
  institution text not null check (length(institution) between 1 and 300),
  active boolean not null default true,
  source_revision text not null,
  updated_at timestamptz not null default now()
);
create table public.cssd_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
create table public.cssd_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier text not null check (tier in ('free','professional','institution')),
  expires_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  check ((tier = 'free' and expires_at is null) or (tier <> 'free' and expires_at is not null))
);
create table public.cssd_claim_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  scholar_id bigint not null references public.cssd_scholar_catalog(scholar_id),
  kind text not null check (kind in ('claim','correct','remove')),
  verified_email text not null,
  description text not null check (length(description) between 10 and 2000),
  status text not null default 'pending' check (status in ('pending','approved','rejected','withdrawn')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  review_note text check (length(review_note) <= 2000)
);
create unique index cssd_claim_one_pending
  on public.cssd_claim_requests(requester_id, scholar_id, kind) where status='pending';
create index cssd_claim_queue on public.cssd_claim_requests(status, created_at);
create index cssd_claim_requester on public.cssd_claim_requests(requester_id, created_at desc);
create table public.cssd_scholar_ownership (
  scholar_id bigint primary key references public.cssd_scholar_catalog(scholar_id),
  user_id uuid not null references auth.users(id) on delete cascade,
  claim_id uuid not null unique references public.cssd_claim_requests(id) on delete cascade,
  approved_at timestamptz not null default now()
);
create index cssd_ownership_user on public.cssd_scholar_ownership(user_id);
create table public.cssd_account_audit (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  object_id text not null,
  subject_id uuid references auth.users(id) on delete set null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index cssd_audit_subject on public.cssd_account_audit(subject_id, created_at desc);

-- All access is through narrowly scoped RPCs. No table privileges for web roles.
alter table public.cssd_scholar_catalog enable row level security;
alter table public.cssd_admins enable row level security;
alter table public.cssd_memberships enable row level security;
alter table public.cssd_claim_requests enable row level security;
alter table public.cssd_scholar_ownership enable row level security;
alter table public.cssd_account_audit enable row level security;
revoke all on public.cssd_scholar_catalog, public.cssd_admins, public.cssd_memberships,
 public.cssd_claim_requests, public.cssd_scholar_ownership, public.cssd_account_audit
 from public, anon, authenticated;
-- Defense in depth if explicit read privileges are later granted.
create policy cssd_claim_owner_read on public.cssd_claim_requests for select to authenticated
 using (requester_id = (select auth.uid()));
create policy cssd_membership_owner_read on public.cssd_memberships for select to authenticated
 using (user_id = (select auth.uid()));
create policy cssd_ownership_owner_read on public.cssd_scholar_ownership for select to authenticated
 using (user_id = (select auth.uid()));

create function cssd_private.require_verified() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null or not exists (
    select 1 from auth.users where id=v_user and email_confirmed_at is not null and email is not null
      and (banned_until is null or banned_until <= now())
  ) then
    raise exception 'verified account required' using errcode='42501';
  end if;
  return v_user;
end $$;

create function cssd_private.require_admin() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid := cssd_private.require_verified();
begin
  if not exists (select 1 from public.cssd_admins where user_id=v_user) then
    raise exception 'administrator required' using errcode='42501';
  end if;
  return v_user;
end $$;

create function cssd_private.effective_tier(p_user uuid) returns text
language sql stable security definer set search_path='' as $$
  select coalesce((select tier from public.cssd_memberships
    where user_id=p_user and tier<>'free' and expires_at>now()), 'free')
$$;

-- This can be called by future protected API handlers; never trust a client-side role.
create function public.cssd_can(p_permission text) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid := cssd_private.require_verified();
        v_tier text := cssd_private.effective_tier(v_user);
begin
  return case p_permission
    when 'account:use' then true
    when 'scholar:claim' then true
    when 'premium:read' then v_tier in ('professional','institution')
    when 'institution:use' then v_tier='institution'
    when 'admin:manage' then exists(select 1 from public.cssd_admins where user_id=v_user)
    else false
  end;
end $$;

create function public.cssd_my_account() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid := cssd_private.require_verified();
        v_tier text := cssd_private.effective_tier(v_user);
begin
  return jsonb_build_object(
    'user_id',v_user,
    'email',(select email from auth.users where id=v_user),
    'created_at',(select created_at from auth.users where id=v_user),
    'tier',v_tier,
    'expires_at',(select expires_at from public.cssd_memberships where user_id=v_user and tier=v_tier and expires_at>now()),
    'is_admin',exists(select 1 from public.cssd_admins where user_id=v_user),
    'permissions',jsonb_build_object('premium_read',v_tier in ('professional','institution'),'institution_use',v_tier='institution'),
    'ownership',coalesce((select jsonb_agg(jsonb_build_object('scholar_id',o.scholar_id,'name',c.name,'institution',c.institution))
      from public.cssd_scholar_ownership o join public.cssd_scholar_catalog c using(scholar_id) where o.user_id=v_user),'[]'::jsonb),
    'claims',coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (
      select r.id,r.scholar_id,c.name,c.institution,r.kind,r.status,r.created_at,r.reviewed_at,r.review_note
      from public.cssd_claim_requests r join public.cssd_scholar_catalog c using(scholar_id)
      where r.requester_id=v_user order by r.created_at desc limit 100
    )q),'[]'::jsonb)
  );
end $$;

create function public.cssd_find_scholars(p_query text) returns table(scholar_id bigint, name text, institution text)
language plpgsql stable security definer set search_path='' as $$
begin
  perform cssd_private.require_verified();
  if length(trim(coalesce(p_query,''))) not between 1 and 120 then return; end if;
  -- Literal substring matching (no wildcard injection).
  return query select c.scholar_id,c.name,c.institution from public.cssd_scholar_catalog c
    where c.active and (c.scholar_id::text=trim(p_query) or strpos(lower(c.name),lower(trim(p_query)))>0)
    order by (c.scholar_id::text=trim(p_query)) desc,c.name,c.institution,c.scholar_id limit 40;
end $$;

create function public.cssd_submit_claim(p_scholar_id bigint,p_kind text,p_description text) returns uuid
language plpgsql security definer set search_path='' as $$
declare v_user uuid := cssd_private.require_verified();
        v_id uuid;
        v_email text;
begin
  if p_kind is null or p_kind not in ('claim','correct','remove') or length(trim(coalesce(p_description,''))) not between 10 and 2000 then
    raise exception 'invalid request' using errcode='22023';
  end if;
  if not exists(select 1 from public.cssd_scholar_catalog where scholar_id=p_scholar_id and active) then
    raise exception 'scholar not found' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));
  if (select count(*) from public.cssd_claim_requests where requester_id=v_user and status='pending')>=5
    or (select count(*) from public.cssd_claim_requests where requester_id=v_user and created_at>now()-interval '1 day')>=10 then
    raise exception 'request limit reached' using errcode='22023';
  end if;
  if p_kind='claim' and exists(select 1 from public.cssd_scholar_ownership where scholar_id=p_scholar_id) then
    raise exception 'record already claimed' using errcode='23505';
  end if;
  select email into v_email from auth.users where id=v_user;
  insert into public.cssd_claim_requests(requester_id,scholar_id,kind,verified_email,description)
    values(v_user,p_scholar_id,p_kind,v_email,trim(p_description)) returning id into v_id;
  insert into public.cssd_account_audit(actor_id,action,object_id,subject_id) values(v_user,'claim.submit',v_id::text,v_user);
  return v_id;
end $$;

create function public.cssd_withdraw_claim(p_request_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare v_user uuid := cssd_private.require_verified();
begin
  update public.cssd_claim_requests set status='withdrawn' where id=p_request_id and requester_id=v_user and status='pending';
  if not found then raise exception 'request not available' using errcode='42501'; end if;
  insert into public.cssd_account_audit(actor_id,action,object_id,subject_id) values(v_user,'claim.withdraw',p_request_id::text,v_user);
end $$;

create function public.cssd_admin_claim_queue(p_status text default 'pending') returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  perform cssd_private.require_admin();
  if p_status not in ('pending','approved','rejected','withdrawn') then raise exception 'invalid status' using errcode='22023'; end if;
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (
    select r.id,r.requester_id,r.verified_email,r.scholar_id,c.name,c.institution,r.kind,r.description,
      r.status,r.created_at,r.reviewed_at,r.review_note from public.cssd_claim_requests r
      join public.cssd_scholar_catalog c using(scholar_id)
      where r.status=p_status order by r.created_at desc limit 100
  )q),'[]'::jsonb);
end $$;

create function public.cssd_admin_review_claim(p_request_id uuid,p_decision text,p_note text) returns void
language plpgsql security definer set search_path='' as $$
declare v_admin uuid := cssd_private.require_admin();
        v_r public.cssd_claim_requests%rowtype;
begin
  if p_decision is null or p_decision not in ('approved','rejected') or length(trim(coalesce(p_note,''))) not between 5 and 2000 then
    raise exception 'review decision and evidence required' using errcode='22023';
  end if;
  select * into v_r from public.cssd_claim_requests where id=p_request_id for update;
  if not found or v_r.status<>'pending' then raise exception 'request not pending' using errcode='22023'; end if;
  if v_r.requester_id=v_admin then raise exception 'self review prohibited' using errcode='42501'; end if;
  if p_decision='approved' then
    if not exists(select 1 from auth.users where id=v_r.requester_id and email_confirmed_at is not null
      and lower(email)=lower(v_r.verified_email) and (banned_until is null or banned_until<=now())) then
      raise exception 'request identity changed; submit again' using errcode='42501';
    end if;
    if v_r.kind='claim' then
      -- Primary key enforces exclusive ownership; concurrent reviews cannot both win.
      insert into public.cssd_scholar_ownership(scholar_id,user_id,claim_id)
        values(v_r.scholar_id,v_r.requester_id,v_r.id);
    end if;
    -- correct/remove approval records an administrative decision; it does not edit public static data.
  end if;
  update public.cssd_claim_requests set status=p_decision,reviewed_at=now(),reviewed_by=v_admin,review_note=trim(p_note) where id=v_r.id;
  insert into public.cssd_account_audit(actor_id,action,object_id,subject_id,detail)
    values(v_admin,'claim.'||p_decision,v_r.id::text,v_r.requester_id,jsonb_build_object('kind',v_r.kind));
end $$;

create function public.cssd_admin_member_lookup(p_email text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare v_target uuid;
begin
  perform cssd_private.require_admin();
  select id into v_target from auth.users where lower(email)=lower(trim(p_email)) and email_confirmed_at is not null;
  if v_target is null then return null; end if;
  return jsonb_build_object('user_id',v_target,'email',(select email from auth.users where id=v_target),
    'tier',cssd_private.effective_tier(v_target),'expires_at',(select expires_at from public.cssd_memberships where user_id=v_target),
    'created_at',(select created_at from auth.users where id=v_target));
end $$;

create function public.cssd_admin_set_membership(p_user_id uuid,p_tier text,p_expires_at timestamptz,p_reason text) returns void
language plpgsql security definer set search_path='' as $$
declare v_admin uuid := cssd_private.require_admin();
begin
  if p_tier is null or p_tier not in ('free','professional','institution')
    or length(trim(coalesce(p_reason,''))) not between 5 and 500
    or (p_tier='free' and p_expires_at is not null)
    or (p_tier<>'free' and (p_expires_at is null or p_expires_at<=now())) then
    raise exception 'invalid membership settings' using errcode='22023';
  end if;
  if not exists(select 1 from auth.users where id=p_user_id and email_confirmed_at is not null) then
    raise exception 'verified account required' using errcode='22023';
  end if;
  insert into public.cssd_memberships(user_id,tier,expires_at,updated_by)
    values(p_user_id,p_tier,p_expires_at,v_admin)
    on conflict(user_id) do update set tier=excluded.tier,expires_at=excluded.expires_at,updated_at=now(),updated_by=excluded.updated_by;
  insert into public.cssd_account_audit(actor_id,action,object_id,subject_id,detail)
    values(v_admin,'membership.set',p_user_id::text,p_user_id,jsonb_build_object('tier',p_tier,'expires_at',p_expires_at,'reason',trim(p_reason)));
end $$;

revoke execute on all functions in schema cssd_private from public, anon, authenticated;
revoke execute on function public.cssd_can(text),public.cssd_my_account(),public.cssd_find_scholars(text),
 public.cssd_submit_claim(bigint,text,text),public.cssd_withdraw_claim(uuid),public.cssd_admin_claim_queue(text),
 public.cssd_admin_review_claim(uuid,text,text),public.cssd_admin_member_lookup(text),
 public.cssd_admin_set_membership(uuid,text,timestamptz,text) from public, anon;
grant execute on function public.cssd_can(text),public.cssd_my_account(),public.cssd_find_scholars(text),
 public.cssd_submit_claim(bigint,text,text),public.cssd_withdraw_claim(uuid),public.cssd_admin_claim_queue(text),
 public.cssd_admin_review_claim(uuid,text,text),public.cssd_admin_member_lookup(text),
 public.cssd_admin_set_membership(uuid,text,timestamptz,text) to authenticated;
commit;
