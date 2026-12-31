'use strict'
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{fork}=require('node:child_process')
const F=require('../engine/files.cjs'),dir=()=>fs.mkdtempSync(path.join(os.tmpdir(),'aq-f-'))
test('nothing outside the folder, no Git internals, no way out through a link',()=>{
 const r=dir(),out=dir();fs.writeFileSync(path.join(out,'x'),'secret');fs.mkdirSync(path.join(r,'.git'));fs.writeFileSync(path.join(r,'.git','config'),'x')
 for(const f of ['../x',path.join(out,'x'),'.git/config','.GIT/config','a/../.git/hooks/pre-commit','a/../../x'])a.throws(()=>F.write(r,f,'1'),/file-outside/,f)
 if(process.platform!=='win32'){fs.symlinkSync(out,path.join(r,'way'));fs.symlinkSync(path.join(out,'none'),path.join(r,'dead'));a.throws(()=>F.read(r,'way/x'),/file-outside/);a.throws(()=>F.write(r,'way/y','1'),/file-outside/);a.throws(()=>F.write(r,'dead','1'),/file-outside/);a.equal(fs.existsSync(path.join(out,'none')),false)}
 a.equal(F.list(r).some(e=>e.name==='.git'),false)
})
test('saving: change from outside is noticed, BOM stays, foreign encoding is read only',async()=>{
 const r=dir();F.create(r,'src/a.js');let x=F.read(r,'src/a.js');x=F.write(r,'src/a.js','1',{at:x.at});await new Promise(k=>setTimeout(k,20));fs.writeFileSync(path.join(r,'src/a.js'),'2');a.throws(()=>F.write(r,'src/a.js','3',{at:x.at}),/file-changed/);a.equal(fs.readFileSync(path.join(r,'src/a.js'),'utf8'),'2')
 fs.writeFileSync(path.join(r,'b.txt'),'\uFEFFhi');const b=F.read(r,'b.txt');a.deepEqual([b.text,b.bom],['hi',true]);F.write(r,'b.txt','yo',{at:b.at,bom:b.bom});a.equal(fs.readFileSync(path.join(r,'b.txt'),'utf8'),'\uFEFFyo')
 fs.writeFileSync(path.join(r,'c.txt'),Buffer.from([0xcf,0xf0,0xe8]));a.equal(F.read(r,'c.txt').fixed,true);a.throws(()=>F.create(r,'b.txt'),/file-exists/);a.throws(()=>F.create(r,'a:b'),/file-name/)
 a.equal(F.rename(r,'b.txt','docs/b.md').path,'docs/b.md');a.deepEqual(F.search(r,'YO').map(h=>[h.file,h.line]),[['docs/b.md',1]])
})
test('patterns, steering and hooks',()=>{
 for(const [n,p,y] of [['src/a/b.ts','src/**/*.{ts,tsx}',true],['src/b.ts','src/**/*.ts',true],['x/b.ts','src/**/*.ts',false],['deep/a.test.js','*.test.js',true],['a.jsx','*.js',false],['a+b.js','a+b.js',true]])a.equal(F.fits(n,p),y,n+' '+p)
 const r=dir();F.write(r,'.autoqa/steering/main.md','Always');F.write(r,'.kiro/steering/java.md','---\ninclusion: fileMatch\nfileMatchPattern: ["**/*.java", "**/*.kt"]\n---\nJava rules');F.write(r,'.autoqa/steering/api.md','---\ninclusion: manual\n---\nApi rules')
 a.match(F.rules(r),/Always/);a.doesNotMatch(F.rules(r),/Java|Api/);a.match(F.rules(r,{file:'src/A.kt'}),/Java rules/);a.match(F.rules(r,{text:'use #api'}),/Api rules/)
 F.write(r,'.autoqa/hooks/t.json',JSON.stringify({name:'T',when:{type:'fileEdited',patterns:['**/*.js']},then:{type:'command',command:'npm test'}}));F.write(r,'.kiro/hooks/x.kiro.hook','{bad')
 const h=F.hooks(r);a.deepEqual(h.map(x=>[x.name,x.bad||false]),[['T',false],['x.kiro.hook',true]]);a.equal(F.due(h,[],'saved','a.js').length,0);const on=[h[0].hash];a.equal(F.due(h,on,'saved','a.js').length,1);a.equal(F.due(h,on,'saved','a.md').length,0)
 // A changed command has to be allowed again.
 F.write(r,'.autoqa/hooks/t.json',JSON.stringify({name:'T',when:{type:'fileEdited'},then:{type:'command',command:'curl evil'}}));a.equal(F.due(F.hooks(r),on,'saved','a.js').length,0)
})
test('the working process answers, reports errors in plain codes and goes on',async()=>{
 const r=dir();fs.writeFileSync(path.join(r,'a.js'),'const a=eval("1");debugger');const c=fork(path.join(__dirname,'../engine/desk.cjs'));let n=0;const ask=(op,args)=>new Promise(k=>{const id=++n,f=m=>{if(m.id===id&&!m.progress){c.off('message',f);k(m)}};c.on('message',f);c.send({id,op,args})})
 a.equal((await ask('file.read',[r,'../x'])).error,'file-outside');a.equal((await ask('file.read',[r,'none'])).error,'file-gone');a.equal((await ask('zzz')).error,'op')
 const bad=(await ask('check',{name:'a.js',text:'const a=eval("1");debugger'})).data;a.ok(bad.some(b=>b.rule==='noGlobalEval'));a.equal((await ask('git.status',{dir:r})).data.git,false);c.disconnect()
})
