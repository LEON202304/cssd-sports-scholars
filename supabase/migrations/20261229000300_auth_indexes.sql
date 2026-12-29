-- Keep foreign-key lookups efficient as the claims and audit tables grow.
begin;
create index cssd_audit_actor on public.cssd_account_audit(actor_id);
create index cssd_claim_reviewer on public.cssd_claim_requests(reviewed_by);
create index cssd_claim_scholar on public.cssd_claim_requests(scholar_id);
create index cssd_membership_granter on public.cssd_memberships(updated_by);
commit;
