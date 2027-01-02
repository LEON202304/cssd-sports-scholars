import fs from 'node:fs/promises';
import {constants} from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolveScopedImaClient} from './ima.mjs';
import {syncReviewed,preparePendingReviews} from './reviewed-sync.mjs';

const maxBytes=64*1024*1024;
const own=s=>typeof process.getuid!=='function'||s.uid===process.getuid();
function privateFile(s){return s.isFile()&&(s.mode&0o077)===0&&own(s)&&s.nlink===1;}
async function readPrivate(p,optional=false){
  let fd;
  try{
    fd=await fs.open(p,constants.O_RDONLY|constants.O_NOFOLLOW);
    const s=await fd.stat();
    if(!privateFile(s)||s.size>maxBytes)throw Error('PRIVATE_FILE_REQUIRED');
    return JSON.parse(await fd.readFile('utf8'));
  }catch(e){if(optional&&e.code==='ENOENT')return null;throw e;}
  finally{await fd?.close();}
}
async function atomic(p,data){
  const tmp=p+'.'+randomUUID()+'.tmp';
  try{await fs.writeFile(tmp,JSON.stringify(data,null,2),{mode:0o600,flag:'wx'});await fs.rename(tmp,p);}
  finally{await fs.rm(tmp,{force:true});}
}
async function privatePaths(values){
  if(!values.every(p=>typeof p==='string'&&path.isAbsolute(p)))throw Error('PRIVATE_PATHS_REQUIRED');
  const dirs=await Promise.all(values.map(p=>fs.realpath(path.dirname(p))));
  if(new Set(dirs).size!==1)throw Error('SAME_PRIVATE_DIRECTORY_REQUIRED');
  const dir=dirs[0],root=await fs.realpath(new URL('../../',import.meta.url)),s=await fs.stat(dir);
  if(dir===root||dir.startsWith(root+path.sep)||!s.isDirectory()||(s.mode&0o077)!==0||!own(s))throw Error('PRIVATE_DIRECTORY_REQUIRED');
  const files=values.map(p=>path.join(dir,path.basename(p)));
  if(new Set(files).size!==files.length||files.some(p=>path.basename(p)==='.reviewed-sync.lock'))throw Error('PRIVATE_PATHS_REQUIRED');
  for(const p of files){
    try{if(!privateFile(await fs.lstat(p)))throw Error('PRIVATE_FILE_REQUIRED');}catch(e){if(e.code!=='ENOENT')throw e;}
  }
  return {files,lockPath:path.join(dir,'.reviewed-sync.lock')};
}

export async function createPrivateReviewLoaders(reviewPath,catalogPath){
  await privatePaths([reviewPath,catalogPath]);
  async function readAt(index){
    const {files}=await privatePaths([reviewPath,catalogPath]);
    return readPrivate(files[index]);
  }
  return {loadReviewRegistry:()=>readAt(0),loadCatalog:()=>readAt(1)};
}

export async function runReviewedSync({reviewPath,catalogPath,statePath,client,clock=Date.now,maxQueries=20,ttlMs=86400000}={}) {
  const {files:[review,catalog,state],lockPath}=await privatePaths([reviewPath,catalogPath,statePath]);
  let lock;
  try{
    lock=await fs.open(lockPath,'wx',0o600);
    const registry=await readPrivate(review);
    const prior=await readPrivate(state,true);
    let scoped;
    const lazyClient=client??{search:async(q,cursor,signal)=>{
      scoped??=resolveScopedImaClient(process.env,fetch,{signal});
      return (await scoped).search(q,cursor,signal);
    }};
    const result=await syncReviewed(registry,{client:lazyClient,state:prior,clock,maxQueries,ttlMs});
    await atomic(catalog,result.catalog);
    await atomic(state,result.state);
    return result.audit;
  }finally{
    if(lock){await lock.close();await fs.rm(lockPath,{force:true});}
  }
}

export async function runPendingReviewBatch({pendingPath,query,client,limit=20}={}){
  const {files:[out]}=await privatePaths([pendingPath]);
  try{await fs.lstat(out);throw Error('PENDING_OUTPUT_EXISTS');}catch(e){if(e.code!=='ENOENT')throw e;}
  let scoped;
  const lazyClient=client??{search:async(q,cursor,signal)=>{
    scoped??=resolveScopedImaClient(process.env,fetch,{signal});
    return (await scoped).search(q,cursor,signal);
  }};
  const result=await preparePendingReviews(lazyClient,query,{limit});
  // Never replace an existing review file; pending rows have no permissions.
  await fs.writeFile(out,JSON.stringify(result.pending,null,2),{mode:0o600,flag:'wx'});
  return result.audit;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv[2]==='prepare'){
      const audit=await runPendingReviewBatch({pendingPath:process.env.SCHOLAR_PENDING_REVIEW_PATH,query:process.env.SCHOLAR_REVIEW_LOOKUP_QUERY});
      console.log(JSON.stringify({status:'pending_review_prepared',...audit}));
    }else{
    if(process.argv[2]!==undefined)throw Error('INVALID_REVIEW_COMMAND');
    const audit=await runReviewedSync({reviewPath:process.env.SCHOLAR_REVIEW_PATH,catalogPath:process.env.SCHOLAR_CATALOG_PATH,statePath:process.env.SCHOLAR_REVIEW_STATE_PATH,
      maxQueries:Number(process.env.SCHOLAR_REVIEW_MAX_QUERIES??20)});
    const partial=audit.upstreamFailed>0||audit.deferred>0||audit.missingInPartial>0;
    console.log(JSON.stringify({status:partial?'reviewed_sync_partial':'reviewed_sync_complete',...audit}));
    if(partial)process.exitCode=2;
    }
  }catch{console.error('Reviewed sync failed; check private directory, registry, scope and configuration.');process.exitCode=1;}
}
