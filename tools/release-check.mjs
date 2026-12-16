import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = f => fs.readFileSync(path.join(root,f))
const hash = b => createHash('sha256').update(b).digest('hex')
const git = (...a) => execFileSync('git', a, {cwd:root, maxBuffer:64*1024*1024})
const branch='refs/heads/renewal/light-shadow'
const domain='https://jisun-portfolio-renewal.vercel.app'
const lock='release-lock.json'
const config=['.gitignore','.nojekyll','.gitattributes','.githooks/pre-commit','.githooks/pre-push','.githooks/reference-transaction','vercel.json','tools/release-check.mjs',lock]
const parse = data => JSON.parse(data.toString())
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const publicPath = f => f==='index.html'||(/^assets\/(?!local\/)[a-zA-Z0-9_./-]+$/.test(f)&&!f.split('/').some(s=>!s||s.startsWith('.')))
const readLock = b => {
  const obj=parse(b)
  check(obj['index.html'] && Object.entries(obj).every(([f,h])=>publicPath(f)&&/^[0-9a-f]{64}$/.test(h)),'Unsafe release inventory')
  return obj
}
function listFiles(dir='assets'){
  return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>{
    const f=dir+'/'+e.name
    check(!e.isSymbolicLink(),'Symbolic link '+f)
    if(f==='assets/local')return []
    return e.isDirectory()?listFiles(f):[f]
  })
}
function checkFiles(expected){
  const actual=['index.html',...listFiles()]
  check(actual.length===Object.keys(expected).length,'Unexpected or missing public paths')
  for(const f of actual)check(publicPath(f)&&hash(read(f))===expected[f],'File drift: '+f)
}
function candidate(ref,expected){
  const names=git('ls-tree','-r','--name-only','-z',ref).toString().split('\0').filter(Boolean)
  const wanted=[...Object.keys(expected),...config]
  check(names.length===wanted.length&&wanted.every(f=>names.includes(f)),'Git tree does not match approved paths')
  check(git('diff','--name-only',ref,'--').length===0,'Working tree or index differs from release')
  const tree=git('ls-tree','-r','-z',ref).toString().split('\0').filter(Boolean)
  for(const entry of tree){
    const [meta,f]=entry.split('\t')
    const [mode,kind,oid]=meta.split(' ')
    const bytes=read(f)
    const local=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
    check(kind==='blob'&&mode===(f.startsWith('.githooks/')?'100755':'100644')&&oid===local,'Git bytes or mode differ: '+f)
  }
}
async function live(expected){
  const paths=Object.keys(expected)
  const verify=async()=>{
    while(paths.length){
      const f=paths.pop()
      const res=await fetch(domain+'/'+(f==='index.html'?'':f),{redirect:'error',signal:AbortSignal.timeout(30000),headers:{'cache-control':'no-cache'}})
      check(res.ok&&hash(Buffer.from(await res.arrayBuffer()))===expected[f],'Production drift: '+f)
    }
  }
  await Promise.all(Array.from({length:6},verify))
  console.log('Live files verified:',Object.keys(expected).length)
}
const tracking='refs/remotes/origin/renewal/light-shadow'
const marker='release-id.txt'
const stamp=oid=>hash('portfolio-release:'+oid)
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function deployed(oid){
  const response=await fetch(domain+'/'+marker+'?release='+stamp(oid),{
    redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)
  })
  return response.ok && (await response.text()).trim()===stamp(oid)
}
async function waitForRelease(probe,attempts=60,sleep=()=>delay(5000)){
  let reason='previous deployment or missing marker'
  for(let i=0;i<attempts;i++){
    try{if(await probe())return}catch(error){reason=error.message}
    if(i+1<attempts)await sleep()
  }
  throw Error('Production deployment not confirmed: '+reason)
}
function compareGit(oid,files){
  check(git('rev-parse','HEAD').toString().trim()===oid,'Local HEAD changed')
  check(git('remote','get-url','origin').toString().trim()==='https://github.com/junes-lie/portfolio.git','Unexpected origin')
  const remote=execFileSync('git',['ls-remote','--exit-code','origin',branch],{
    cwd:root,timeout:30000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}
  }).toString().split(/\s/)[0]
  check(remote===oid,'GitHub commit mismatch: '+remote)
  checkFiles(files)
  candidate(oid,files)
}
async function finalCheck(oid,files,wait){
  check(/^[0-9a-f]{40}$/.test(oid),'Invalid commit')
  const log=git('rev-parse','--git-path','production-verification.json').toString().trim()
  const record=(status,error)=>fs.writeFileSync(path.resolve(root,log),
    JSON.stringify({oid,status,error,time:new Date().toISOString(),files:Object.keys(files).length},null,2))
  record('pending')
  try{
    console.error('Verifying production deployment',oid)
    await waitForRelease(()=>deployed(oid),wait?60:1)
    compareGit(oid,files)
    await live(files)
    compareGit(oid,files)
    check(await deployed(oid),'Production changed during verification')
    record('verified')
    console.error('VERIFIED local / GitHub / Vercel',oid)
  }catch(error){
    record('failed',error.message)
    throw error
  }
}
async function run(){
  const mode=process.argv[2], files=readLock(read(lock))
  if(mode==='after'||mode==='verify')return finalCheck(process.argv[3]||git('rev-parse','HEAD').toString().trim(),files,mode==='after')
  if(mode==='live')return live(files)
  if(mode==='push'){
    for(const line of fs.readFileSync(0,'utf8').trim().split('\n').filter(Boolean)){
      const [,next,dest,prev]=line.trim().split(/\s+/)
      if(dest!==branch)continue
      check(next===git('rev-parse','HEAD').toString().trim(),'Push the verified HEAD only')
      git('merge-base','--is-ancestor',prev,next)
      checkFiles(files)
      candidate(next,files)
      const before=prev==='16d9ed8e12b5c4c101e80edc5589802d4df58888'?files:readLock(git('show',prev+':'+lock))
      for(const f of Object.keys(before))check(files[f],'Production path removed: '+f)
      await live(before)
    }
    return
  }
  if(mode==='commit'&&git('symbolic-ref','-q','HEAD').toString().trim()!==branch)return
  checkFiles(files)
  if(mode==='commit')candidate(git('write-tree').toString().trim(),files)
  else if(mode==='git')candidate('HEAD',files)
  else if(mode==='build'){
    // Publish only the verified files. Never copy the working directory.
    const dist=path.join(root,'dist')
    const oid=process.env.VERCEL_GIT_COMMIT_SHA||git('rev-parse','HEAD').toString().trim()
    check(/^[0-9a-f]{40}$/.test(oid),'Missing deployment commit')
    fs.mkdirSync(dist)
    fs.writeFileSync(path.join(dist,marker),stamp(oid)+'\n',{flag:'wx'})
    for(const f of Object.keys(files)){
      const dst=path.join(dist,f)
      fs.mkdirSync(path.dirname(dst),{recursive:true})
      fs.copyFileSync(path.join(root,f),dst,fs.constants.COPYFILE_EXCL)
      check(hash(fs.readFileSync(dst))===files[f],'Build mismatch '+f)
    }
  }else check(mode==='check','Expected check, build, git, live, push or commit')
  console.log('Release verified:',Object.keys(files).length)
}
export {stamp,waitForRelease}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))run().catch(e=>{console.error(e.message,e.cause?.message||'');process.exitCode=1})
