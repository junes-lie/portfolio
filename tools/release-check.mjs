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
const config=['.gitignore','.nojekyll','.gitattributes','.githooks/pre-commit','.githooks/pre-push','vercel.json','tools/release-check.mjs',lock]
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
async function run(){
  const mode=process.argv[2], files=readLock(read(lock))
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
    fs.mkdirSync(dist)
    for(const f of Object.keys(files)){
      const dst=path.join(dist,f)
      fs.mkdirSync(path.dirname(dst),{recursive:true})
      fs.copyFileSync(path.join(root,f),dst,fs.constants.COPYFILE_EXCL)
      check(hash(fs.readFileSync(dst))===files[f],'Build mismatch '+f)
    }
  }else check(mode==='check','Expected check, build, git, live, push or commit')
  console.log('Release verified:',Object.keys(files).length)
}
run().catch(e=>{console.error(e.message,e.cause?.message||'');process.exitCode=1})
