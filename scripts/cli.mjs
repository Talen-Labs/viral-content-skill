#!/usr/bin/env node
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline';

const defaultBase = 'https://api.talenlabs.com/api-hub';
const usage = `工具怪 API · Node.js 18.12+

  node cli.mjs discover [关键词 | -q 查询] [--platform 平台] [-l 条数] [-s 最低分] [--include-unavailable]
  node cli.mjs inspect <工具标识 | -p 平台 -e /接口> [--url 分享链接 [--order popular|latest] [--count 1–50] | --inputs '<JSON 对象>' | --input-file 文件]
  node cli.mjs run <工具标识 | -p 平台 -e /接口> [--url 分享链接 [--order popular|latest] [--count 1–50] | --inputs '<JSON 对象>' | --input-file 文件]
                 [--max-cny 每次最高元数] [--idempotency-key 业务编号] [--async] [--wait] [--wait-timeout 秒]
  node cli.mjs status <运行编号> [--wait] [--wait-timeout 秒]
  node cli.mjs runs [--limit 1–100] [--cursor 游标] [--scope async|all]
  node cli.mjs balance
  node cli.mjs mcp

-p、-e 和 -i 分别指定平台、接口和 JSON 输入。--input-file - 从标准输入读取 JSON。--async 提交后立即返回；--wait 会等待最终状态。
客户密钥使用环境变量 TALEN_API_KEY。TALEN_BASE_URL 可指定自建站点的完整根路径。
调用结果以 JSON 输出；请求编号、操作提示和错误写入标准错误。`;
const toolOptions={provider:'string',endpoint:'string',url:'string',order:'string',count:'string',input:'string',inputs:'string','input-file':'string'};
const optionSets = {
  discover: {query:'string',platform:'string',limit:'string','min-score':'string','include-unavailable':'boolean'},
  inspect: toolOptions,
  run: {...toolOptions,'max-cny':'string','idempotency-key':'string',async:'boolean',wait:'boolean','wait-timeout':'string'},
  status: {wait:'boolean','wait-timeout':'string'},
  runs: {limit:'string',cursor:'string',scope:'string'},
  balance: {},mcp:{}
};
function baseUrl() {
  let base;
  try {base=new URL(process.env.TALEN_BASE_URL || defaultBase);} catch {throw Error('TALEN_BASE_URL 需要完整网址。');}
  const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname);
  if ((base.protocol!=='https:' && !(local && base.protocol==='http:')) || base.username || base.password || base.search || base.hash) {
    throw Error('服务地址需要 HTTPS 和完整前缀。本机回环地址支持 HTTP。');
  }
  return (base.origin + base.pathname).replace(/\/+$/,'');
}
function integer(value, def, low, high, name) {
  if (value===undefined)return def;
  if (!/^\d+$/.test(value) || +value<low || +value>high)throw Error(name+' 应为 '+low+'–'+high+' 之间的整数。');
  return +value;
}
function selectTool(values,positionals) {
  if(values.provider===undefined&&values.endpoint===undefined){
    if(positionals.length!==1||!positionals[0])throw Error('请填写一个工具标识，或同时填写 -p 平台和 -e /接口。');
    return {slug:positionals[0]};
  }
  if(positionals.length||!values.provider||!values.endpoint)throw Error('按接口调用时，请同时填写 -p 平台和 -e /接口，省略工具标识。');
  if(!['social','audio','image','video','doc','model'].includes(values.provider)||!/^\/[a-z0-9-]+$/.test(values.endpoint))throw Error('平台或接口格式有误。可先用 discover 查看平台和接口。');
  return {provider:values.provider,endpoint:values.endpoint};
}
function parseInputs(raw) {
  let data;
  try {data=JSON.parse(raw);} catch {throw Error('输入应为有效的 JSON 对象。');}
  if (!data || typeof data!=='object' || Array.isArray(data))throw Error('输入应为 JSON 对象，例如 {}。');
  return data;
}
async function inputs(options) {
  if(options.url!==undefined){
    if(options.inputs!==undefined||options['input-file']!==undefined)throw Error('请在分享链接和参数 JSON 中选择一种。');
    return {url:options.url,...(options.order!==undefined?{order:options.order}:{}),...(options.count!==undefined?{count:integer(options.count,20,1,50,'--count')}:{})};
  }
  if(options.order!==undefined||options.count!==undefined)throw Error('--order 或 --count 需要同时使用 --url。');
  if(options.inputs!==undefined && options['input-file']!==undefined)throw Error('--inputs 和 --input-file 只能选择一种。');
  if(options['input-file']===undefined)return parseInputs(options.inputs ?? '{}');
  if(options['input-file']==='-'){
    const chunks=[];for await(const chunk of process.stdin)chunks.push(chunk);
    return parseInputs(Buffer.concat(chunks).toString('utf8'));
  }
  return parseInputs(await readFile(options['input-file'],'utf8'));
}
async function request(base,path,{payload,idem,timeoutMs=105000,protocol,notification=false}={}) {
  const headers={Accept:path==='/mcp'?'application/json, text/event-stream':'application/json'};
  if(protocol)headers['MCP-Protocol-Version']=protocol;
  if(payload!==undefined)headers['Content-Type']='application/json';
  if(process.env.TALEN_API_KEY?.trim())headers.Authorization='Bearer '+process.env.TALEN_API_KEY.trim();
  if(idem)headers['Idempotency-Key']=idem;
  let response,body;
  try{
    response=await fetch(base+path,{method:payload===undefined?'GET':'POST',headers,body:payload===undefined?undefined:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(timeoutMs)});
  }catch{throw Error('无法确认此次请求的结果。请核对网络；重试同一次运行时请沿用原请求编号。');}
  if(notification&&response.status===202){await response.body?.cancel();}
  else try{body=await response.json();}catch{throw Error('HTTP '+response.status+'，服务未返回 JSON，请核对服务地址。');}
  return {http:response.status,body,retryAfter:response.headers.get('Retry-After')};
}
async function stdioMcp(base){
  const lines=createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
  const pending=new Set();
  let protocol;
  const send=message=>new Promise((resolve,reject)=>process.stdout.write(JSON.stringify(message)+'\n',error=>error?reject(error):resolve()));
  const errorReply=(id,code,message)=>send({jsonrpc:'2.0',id,error:{code,message}});
  async function relay(line){
    if(!line.trim())return;
    let message;
    try{message=JSON.parse(line);}catch{return errorReply(null,-32700,'消息不是有效 JSON。');}
    if(message?.jsonrpc!=='2.0'||typeof message.method!=='string'||
      ('id' in message&&typeof message.id!=='string'&&!Number.isSafeInteger(message.id)))
      return errorReply(null,-32600,'无效的 MCP 请求。');
    const notification=!Object.hasOwn(message,'id');
    if(!process.env.TALEN_API_KEY?.trim()){
      if(notification)return;
      return errorReply(message.id,-32000,'请在客户端为工具怪设置环境变量 TALEN_API_KEY。');
    }
    let reply;
    try{
      const result=await request(base,'/mcp',{payload:message,protocol,notification,timeoutMs:150000});
      if(result.http===401||result.http===403)throw Error('客户密钥无效或未获授权，请检查 TALEN_API_KEY。');
      if(result.http<200||result.http>=300)throw Error('工具服务返回 HTTP '+result.http+'。同一次运行请保留原请求编号。');
      if(notification)return;
      reply=result.body;
      if(reply?.jsonrpc!=='2.0'||reply.id!==message.id||(!Object.hasOwn(reply,'result')&&!Object.hasOwn(reply,'error')))throw Error('服务返回的 MCP 响应与请求不匹配。');
      if(message.method==='initialize'&&typeof reply.result?.protocolVersion==='string')protocol=reply.result.protocolVersion;
    }catch(error){
      if(notification){console.error(error.message);return;}
      return errorReply(message.id,-32000,error.message);
    }
    await send(reply);
  }
  for await(const line of lines){
    const work=relay(line);pending.add(work);
    work.then(()=>pending.delete(work),()=>pending.delete(work));
    if(pending.size>=8)await Promise.race(pending);
  }
  await Promise.all(pending);
}
function isProcessing(response) {return response.http===202 || ['running','RUNNING'].includes(response.body?.status);}
function print(response) {
  if(response.http<200 || response.http>=300 || ['failed','unknown','FAILED','BLOCKED','UNKNOWN'].includes(response.body?.status)){
    const report={http:response.http,...response.body};
    console.error(JSON.stringify(report,null,2));process.exitCode=1;return;
  }
  console.log(JSON.stringify(response.body,null,2));
}
async function waitForResult(base,id,first,timeout) {
  if(!isProcessing(first))return first;
  console.error('运行编号 '+id+'。可使用 status 单独查询。');
  const deadline=Date.now()+timeout*1000;
  let result=first;
  while(Date.now()<deadline){
    const retry=result.retryAfter;
    const delay=retry&&/^\d+$/.test(retry)?Math.max(1000,Number(retry)*1000):1500;
    await sleep(Math.min(delay,Math.max(0,deadline-Date.now())));
    const remaining=deadline-Date.now();if(remaining<=0)break;
    const seconds=Math.min(25,Math.max(0,Math.floor((remaining-1500)/1000)));
    result=await request(base,'/v1/tools/runs/'+encodeURIComponent(id)+'?wait='+seconds,{timeoutMs:remaining});
    if(result.http!==429&&!isProcessing(result))return result;
  }
  throw Error('等待时间已到。继续查询 status '+id+' 即可。');
}
async function main() {
  const [command,...args]=process.argv.slice(2);
  if(!command || command==='help' || command==='--help' || args.includes('--help')){console.log(usage);return;}
  if(!Object.hasOwn(optionSets,command))throw Error('未知命令。运行 node cli.mjs --help 查看用法。');
  const options=Object.fromEntries(Object.entries(optionSets[command]).map(([key,type])=>[key,{type}]));
  if(command==='discover'){
    options.query.short='q';options.limit.short='l';options['min-score'].short='s';
  }
  const toolCommand=command==='inspect'||command==='run';
  if(toolCommand){options.provider.short='p';options.endpoint.short='e';options.input.short='i';}
  const {values,positionals:p}=parseArgs({args,options,allowPositionals:true,strict:true});
  if(values.input!==undefined){
    if(values.inputs!==undefined)throw Error('JSON 输入只需填写一次。');
    values.inputs=values.input;
  }
  const target=toolCommand?selectTool(values,p):null;
  if((command==='status'&&p.length!==1)||(['balance','runs','mcp'].includes(command)&&p.length)||(command==='discover'&&p.length>1))throw Error('参数数量不正确。按 node cli.mjs --help 查看用法。');
  if(values['wait-timeout']!==undefined&&!values.wait)throw Error('--wait-timeout 需要同时使用 --wait。');
  const base=baseUrl();
  if(command==='mcp')return stdioMcp(base);
  if(command==='discover'){
    if(p.length&&values.query!==undefined)throw Error('关键词只需填写一次。');
    const limit=integer(values.limit,50,1,100,'--limit');
    const minScore=integer(values['min-score'],0,0,1000,'--min-score');
    print(await request(base,'/v1/tools/discover',{payload:{query:values.query??p[0]??'',platform:values.platform,limit,minScore,includeUnavailable:values['include-unavailable']}}));return;
  }
  if(command==='inspect'){
    const validate=values.inputs!==undefined||values['input-file']!==undefined;
    const payload={...target};
    if(validate){payload.validate=true;payload.input=await inputs(values);}
    else if(values.url!==undefined||values.order!==undefined||values.count!==undefined)payload.input=await inputs(values);
    print(await request(base,'/v1/tools/inspect',{payload}));return;
  }
  if(command==='runs'){
    const query=new URLSearchParams({limit:String(integer(values.limit,20,1,100,'--limit'))});
    if(values.cursor)query.set('cursor',values.cursor);
    if(values.scope){if(!['async','all'].includes(values.scope))throw Error('--scope 需要 async 或 all。');query.set('scope',values.scope);}
    print(await request(base,'/v1/tools/runs?'+query));return;
  }
  if(command==='balance'){print(await request(base,'/v1/balance'));return;}
  const timeout=integer(values['wait-timeout'],120,1,3600,'--wait-timeout');
  let response;
  if(command==='run'){
    const params=await inputs(values);
    const ceiling=values['max-cny'];
    if(ceiling!==undefined&&(!/^(?:\d+\.?\d*|\.\d+)$/.test(ceiling)||Number(ceiling)>99999))throw Error('--max-cny 需填写 0 至 99999 之间的人民币金额。');
    const idem=values['idempotency-key'] ?? 'cli.'+randomUUID();
    if(!/^[A-Za-z0-9._:-]{1,128}$/.test(idem))throw Error('请求编号需要 1–128 位字母、数字或 ._:-。');
    console.error('请求编号 '+idem+'。同一次运行重试时请沿用此编号和原参数。');
    const action=target.slug??target.endpoint.slice(1);
    const payload={...target,...(target.provider?{input:params}:{inputs:params}),async:!!(values.async||values.wait)};
    if(ceiling!==undefined)payload.max_cny=Number(ceiling);
    response=await request(base,'/v1/tools/run',{payload,idem,...(['post-comments','post-comments-plus'].includes(action)?{timeoutMs:150000}:{})});
  }else{
    response=await request(base,'/v1/tools/runs/'+encodeURIComponent(p[0]));
  }
  if(values.wait && isProcessing(response)){
    const id=command==='status'?p[0]:response.body?.runId;
    if(!id)throw Error('服务已受理，但未返回运行编号。请保留原请求编号核对。');
    response=await waitForResult(base,id,response,timeout);
  }
  print(response);
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
