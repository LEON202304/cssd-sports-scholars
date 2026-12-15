import fs from 'node:fs';import vm from 'node:vm';import {audit} from '../adapters/academic.mjs';
const root=new URL('../',import.meta.url);
function load(prefix,names){const files=fs.readdirSync(root).filter(x=>new RegExp('^'+prefix+'\\.[a-f0-9]{8}\\.js$').test(x));if(files.length!==1)throw Error('Expected exactly one '+prefix+' asset; found '+files.length);const code=fs.readFileSync(new URL(files[0],root),'utf8');return vm.runInNewContext(code+'\n;['+names.join(',')+']',Object.create(null),{timeout:10000,contextCodeGeneration:{strings:false,wasm:false}})}
const [s]=load('sports-scholars-data',['S']);const [p,j]=load('sports-cnki-data',['CNKI_P','CNKI_JNL']);console.log(JSON.stringify(audit(s,p,j),null,2));
