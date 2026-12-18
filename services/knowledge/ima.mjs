// Official IMA Skills 1.1.10, knowledge-base/references/api.md. Server only.
export function imaClient(env=process.env,fetcher=fetch){const id=env.IMA_OPENAPI_CLIENTID,key=env.IMA_OPENAPI_APIKEY;async function call(action,body,signal){if(!id||!key)throw Error('IMA_NOT_CONFIGURED');let r;try{r=await fetcher('https://ima.qq.com/openapi/wiki/v1/'+action,{method:'POST',redirect:'error',headers:{'ima-openapi-clientid':id,'ima-openapi-apikey':key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)})}catch{throw Error('IMA_UNAVAILABLE')}if(!r.ok)throw Error('IMA_HTTP_'+r.status);const j=await r.json();if(j.code!==0||!j.data)throw Error('IMA_BUSINESS_ERROR');return j.data}const base=()=>{if(!env.IMA_KNOWLEDGE_BASE_ID)throw Error('IMA_BASE_NOT_CONFIGURED');return env.IMA_KNOWLEDGE_BASE_ID};return {listBases:(cursor='',signal)=>call('get_addable_knowledge_base_list',{cursor,limit:50},signal),listItems:(cursor='',folder='')=>call('get_knowledge_list',{knowledge_base_id:base(),cursor,limit:50,...(folder?{folder_id:folder}:{})}),search:(query,cursor='',signal)=>call('search_knowledge',{query,cursor,knowledge_base_id:base()},signal),mediaInfo:media_id=>call('get_media_info',{media_id})}}

// Resolve a single configured base. No broad search or fallback to another base.
export async function resolveScopedImaClient(env=process.env, fetcher=fetch, {
 expectedName=env.IMA_KNOWLEDGE_BASE_NAME, maxPages=100, signal=AbortSignal.timeout(10000)
}={}) {
 if (typeof env.IMA_KNOWLEDGE_BASE_ID==='string' && env.IMA_KNOWLEDGE_BASE_ID.trim()) return imaClient(env,fetcher);
 const norm=s=>s.normalize('NFKC').replace(/\s+/g,'');
 if(typeof expectedName!=='string'||!norm(expectedName))throw Error('IMA_BASE_NOT_CONFIGURED');
 if(!Number.isSafeInteger(maxPages)||maxPages<1||maxPages>100)throw Error('IMA_SCOPE_LIMIT');
 const client=imaClient(env,fetcher), matches=new Set(), seen=new Set(['']);
 let cursor='',pages=0;
 while(true){
  signal.throwIfAborted();
  if(++pages>maxPages)throw Error('IMA_SCOPE_LIMIT');
  const p=await client.listBases(cursor,signal);
  signal.throwIfAborted();
  if(!p||!Array.isArray(p.addable_knowledge_base_list)||typeof p.is_end!=='boolean')throw Error('IMA_SCOPE_INVALID_PAGE');
  for(const b of p.addable_knowledge_base_list){
   if(typeof b?.id!=='string'||!b.id.trim()||typeof b.name!=='string')throw Error('IMA_SCOPE_INVALID_PAGE');
   if(norm(b.name)===norm(expectedName))matches.add(b.id);
  }
  if(matches.size>1)throw Error('IMA_SCOPE_AMBIGUOUS');
  if(p.is_end)break;
  if(typeof p.next_cursor!=='string'||!p.next_cursor.trim()||seen.has(p.next_cursor))throw Error('IMA_SCOPE_CURSOR');
  seen.add(p.next_cursor);cursor=p.next_cursor;
 }
 if(matches.size!==1)throw Error('IMA_SCOPE_NOT_FOUND');
 return imaClient({...env,IMA_KNOWLEDGE_BASE_ID:matches.values().next().value},fetcher);
}
