#!/usr/bin/env python3
"""Export verified identifiers from the existing CSSD index to non-destructive SQL."""
import argparse, json, pathlib, re, sys
p=argparse.ArgumentParser()
p.add_argument('--index',default='scholars-index.js')
p.add_argument('--revision',required=True,help='Exact Git commit SHA of catalog input')
p.add_argument('--output',type=pathlib.Path,required=True)
p.add_argument('--batch',type=int,default=250)
a=p.parse_args()
if not re.fullmatch(r'[0-9a-f]{40}',a.revision) or not 1<=a.batch<=500:
    p.error('Requires a full Git SHA and safe batch size')
raw=pathlib.Path(a.index).read_text(encoding='utf-8')
m=re.fullmatch(r'\s*window\.CSSD_SCHOLAR_INDEX\s*=\s*(\[.*\])\s*;?\s*',raw,re.S)
if not m: raise SystemExit('Unexpected index format; abort')
rows=json.loads(m[1]); seen=set(); valid=[]; skipped=[]
if not isinstance(rows,list) or not rows: raise SystemExit('Empty index; abort')
def quote(s): return "'"+s.replace("'","''")+"'"
for r in rows:
    i=r.get('id')
    if type(i) is not int or i<=0 or i in seen: raise SystemExit(f'Invalid or duplicate ID: {i}; abort')
    seen.add(i)
    name=str(r.get('n') or '').strip(); org=str(r.get('institution') or '').strip()
    if not name or not org or len(name)>200 or len(org)>300 or '\x00' in name+org:
        skipped.append(i);continue
    valid.append((i,name,org))
if not valid: raise SystemExit('No eligible rows; abort')
a.output.mkdir(parents=True,exist_ok=True)
if list(a.output.glob('catalog_*.sql')): raise SystemExit('Output already contains batches; use new directory')
for n in range(0,len(valid),a.batch):
    values=',\n'.join(f"({i},{quote(name)},{quote(org)},{quote(a.revision)})" for i,name,org in valid[n:n+a.batch])
    # Do not delete or reuse IDs; active records and ownership must not be destroyed by sync.
    sql=f"""begin;
set local standard_conforming_strings=on;
insert into public.cssd_scholar_catalog(scholar_id,name,institution,source_revision)
values
{values}
on conflict (scholar_id) do update set name=excluded.name,institution=excluded.institution,
 source_revision=excluded.source_revision,updated_at=now();
commit;
"""
    (a.output/f'catalog_{1+n//a.batch:03d}.sql').write_text(sql,encoding='utf-8')
report={'source_revision':a.revision,'index_rows':len(rows),'eligible':len(valid),'skipped_missing_or_invalid_name_or_institution':skipped,'batches':(len(valid)+a.batch-1)//a.batch}
(a.output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"rows={len(rows)} eligible={len(valid)} skipped={len(skipped)} batches={report['batches']}")
