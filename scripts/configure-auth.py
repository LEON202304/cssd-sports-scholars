#!/usr/bin/env python3
"""Configure an already verified Supabase project. No private/service key accepted.
Run on a staging branch; do NOT enable the live portal before the release checklist passes.
"""
import argparse,json,pathlib,re
p=argparse.ArgumentParser()
p.add_argument('--project-url',required=True)
p.add_argument('--publishable-key',required=True)
p.add_argument('--enable',action='store_true',help='Enable account UI only after staging verification')
a=p.parse_args()
origin=a.project_url.rstrip('/')
if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',origin): p.error('Expected exact Supabase HTTPS project origin')
if not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]+',a.publishable_key): p.error('Use the publishable key only; secret/service role keys are forbidden')
root=pathlib.Path(__file__).resolve().parent.parent
cp=root/'account/config.js'; index=root/'account/index.html'; edge=root/'edgeone.json'
# Validate all target files before writing.
html=index.read_text(encoding='utf-8'); cfg=json.loads(edge.read_text(encoding='utf-8'))
public_values={'enabled':a.enable,'url':origin,'publishableKey':a.publishable_key}
new_config='// Public configuration only; do not add private keys here.\nexport const AUTH_CONFIG = Object.freeze('+json.dumps(public_values,indent=2)+' );\n'
# Keep account page policy strict and add only the selected origin.
pat=r"connect-src 'self'(?: https://[a-z0-9-]+\.supabase\.co)?(?=\x22|;)"
if len(re.findall(pat,html))!=1: raise SystemExit('Unexpected account CSP; abort')
html=re.sub(pat,"connect-src 'self' "+origin,html)
found=0
for rule in cfg['headers']:
    if rule.get('source')=='/*':
        for h in rule.get('headers',[]):
            if h.get('key','').lower()=='content-security-policy':
                value=h['value']
                if 'connect-src ' not in value: raise SystemExit('Existing global CSP missing connect-src; abort')
                def add(m):
                    sources=[x for x in m.group(1).split() if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',x)]
                    return 'connect-src '+' '.join(sources+[origin])
                h['value']=re.sub(r'connect-src ([^;]+)',add,value,count=1);found+=1
if found!=1: raise SystemExit('Expected one global CSP rule; abort')
cp.write_text(new_config,encoding='utf-8');index.write_text(html,encoding='utf-8')
edge.write_text(json.dumps(cfg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Configured exact project origin; enabled='+str(a.enable)+'. Publishable key not printed.')
