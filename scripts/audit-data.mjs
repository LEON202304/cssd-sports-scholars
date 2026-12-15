import fs from 'node:fs';import {audit} from '../adapters/academic.mjs';
const root=new URL('../',import.meta.url);
// Extract JSON literals without executing browser assets.
export function arrayLiteral(code,name){const m=new RegExp('(?:const|let|var)\\s+'+name+'\\s*=\\s*\\[').exec(code);if(!m)throw Error('Missing array '+name);const start=m.index+m[0].length-1;let depth=0,quoted=false,escaped=false;for(let i=start;i<code.length;i++){const c=code[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue}if(c==='"')quoted=true;else if(c==='[')depth++;else if(c===']'&&--depth===0)return JSON.parse(code.slice(start,i+1))}throw Error('Unterminated array '+name)}
function load(prefix,names){const files=fs.readdirSync(root).filter(x=>new RegExp('^'+prefix+'\\.[a-f0-9]{8}\\.js$').test(x));if(files.length!==1)throw Error('Expected exactly one '+prefix+' asset');const code=fs.readFileSync(new URL(files[0],root),'utf8');return names.map(n=>arrayLiteral(code,n))}
const [s]=load('sports-scholars-data',['S']);const [p,j]=load('sports-cnki-data',['CNKI_P','CNKI_JNL']);console.log(JSON.stringify(audit(s,p,j),null,2));
