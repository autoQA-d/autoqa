'use strict'
const {test}=require('node:test'),a=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),os=require('node:os')
const C=require('../engine/calls.cjs'),M=require('../engine/mcp.cjs')
const serve=f=>new Promise(k=>{const s=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d).on('end',()=>f(q,r,b))}).listen(0,'127.0.0.1',()=>k([s,'http://127.0.0.1:'+s.address().port]))}),json=(r,x,c=200,h={})=>{r.writeHead(c,{'Content-Type':'application/json',...h});r.end(JSON.stringify(x))}
test('a role signs in, its token goes into requests and is renewed after 401',async()=>{
 let n=0,valid='';const [s,base]=await serve((q,r,b)=>{if(q.url==='/login'){const x=JSON.parse(b);if(x.password!=='p')return json(r,{error:1},403);valid=x.login+'-token-'+(++n);return json(r,{refresh_token:'no-no-no-no',data:{user:{id:1},accessToken:valid}})}json(r,{got:q.headers.authorization||'',h:q.headers['x-t']||'',url:q.url,b},q.headers.authorization==='Bearer '+valid||q.headers['x-t']?200:401)})
 const role={id:'1',method:'POST',url:base+'/login',body:'{"login":"admin","password":"p"}'},x=new C.Session()
 let r=await x.send({url:base+'/me'},role);a.equal(JSON.parse(r.body).got,'Bearer admin-token-1');await x.send({url:base+'/me'},role);a.equal(n,1);valid='gone';r=await x.send({url:base+'/me'},role);a.equal(r.status,200);a.equal(n,2)
 r=await x.send({method:'POST',url:base+'/me?t={{token}}',headers:'X-T: {{token}}',body:'{"a":1}'},role);const y=JSON.parse(r.body);a.deepEqual([y.got,y.h,y.url,y.b],['','admin-token-2','/me?t=admin-token-2','{"a":1}'])
 await a.rejects(x.send({url:base},{...role,body:'{"login":"a","password":"z"}'}),/api-login/);await a.rejects(x.send({url:base},{...role,path:'data.nope'}),/api-notoken/);await a.rejects(C.send({url:'file:///etc/passwd'}),/api-url/);s.close()
})
test('token: own path, header, cookie, whole answer',()=>{
 const f=(body,h={},c=[],p)=>C.findToken({body:typeof body==='string'?body:JSON.stringify(body),headers:h,cookies:c},p)
 a.equal(f({a:{list:[{key:'k1'}]}},{},[],'$.a.list[0].key').value,'k1');a.equal(f({},{authorization:'Bearer abc'}).value,'abc');a.equal(f({ok:1},{},['sid=5; HttpOnly','x=1']).cookie,'sid=5; x=1');a.equal(f({ok:1},{'x-key':'q'},[],'header: X-Key').value,'q');a.equal(f({token_type:'Bearer-long-text',csrfToken:'12345678'}),null)
})
test('curl from the browser',()=>{
 a.deepEqual(C.curl(`curl 'https://a.b/x?y=1' \\\n -X PUT -H 'Content-Type: application/json' -H "Host: a.b" --data-raw $'{"a":"it\\'s"}' --compressed`),{method:'PUT',url:'https://a.b/x?y=1',headers:'Content-Type: application/json',body:`{"a":"it's"}`})
 a.deepEqual(C.curl('curl -u me:pw -d a=1 -d b=2 -s localhost:3000/z'),{method:'POST',url:'http://localhost:3000/z',headers:'Authorization: Basic bWU6cHc=',body:'a=1&b=2'});a.throws(()=>C.curl('rm -rf /'),/api-curl/)
})
test('mcp: every usual shape of .json',()=>{
 const [x,y]=M.parse('{"mcpServers":{"atlassian":{"url":"https://mcp.atlassian.com/v1/mcp/authv2"},"git":{"command":"npx","args":["-y","x"],"env":{"T":"1"}}}}');a.deepEqual([x.kind,y.kind,y.env.T],['web','local','1'])
 a.equal(M.parse('{"servers":{"s":{"type":"http","url":"https://mcp.slack.com/mcp","oauth":{"clientId":"1.2","callbackPort":3118}}}}')[0].client,'1.2');a.throws(()=>M.parse('{"mcpServers":{"a":{"url":"http://evil.example/x"}}}'),/mcp-url/);for(const b of ['nope','{}','[]'])a.throws(()=>M.parse(b),/mcp-json/)
})
test('mcp: a local server, an example value left in place, a missing program',async()=>{
 const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'aq-m-')),'s.cjs');fs.writeFileSync(f,"const r=require('readline').createInterface({input:process.stdin});r.on('line',l=>{const m=JSON.parse(l),p=x=>console.log(JSON.stringify({jsonrpc:'2.0',id:m.id,result:x}));if(m.method==='initialize')p({protocolVersion:m.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'x',version:'1'}});if(m.method==='tools/list')p({tools:[{name:'read_it',description:'d',annotations:{readOnlyHint:true},inputSchema:{type:'object'}},{name:'del',inputSchema:{type:'object'}}]});if(m.method==='tools/call')p({content:[{type:'text',text:process.env.KEY+JSON.stringify(m.params.arguments)}]})})")
 const s={name:'x',kind:'local',command:process.execPath,args:[f],env:{KEY:'v'}},c=await M.connect(s);a.deepEqual(c.tools.map(t=>[t.name,t.reads]),[['read_it',true],['del',false]]);a.equal((await c.call('read_it',{a:1})).text,'v{"a":1}');await c.close()
 await a.rejects(M.connect({...s,env:{KEY:'YOUR_TOKEN'}}),/mcp-empty/);await a.rejects(M.connect({...s,command:'no-such-program-here'}),/mcp-command/)
})
test('mcp: sign-in in the browser, forged state refused, saved token used later',async()=>{
 let base,hits=0;const seen={};const [s,b]=await serve((q,r,body)=>{
  const u=new URL(q.url,base)
  if(u.pathname.startsWith('/.well-known/oauth-protected-resource'))return json(r,{resource:base+'/mcp',authorization_servers:[base]})
  if(u.pathname.startsWith('/.well-known/oauth-authorization-server'))return json(r,{issuer:base,authorization_endpoint:base+'/auth',token_endpoint:base+'/token',registration_endpoint:base+'/reg',response_types_supported:['code'],code_challenge_methods_supported:['S256'],token_endpoint_auth_methods_supported:['none']})
  if(u.pathname==='/reg'){hits++;return json(r,{...JSON.parse(body),client_id:'c1'},201)}
  if(u.pathname==='/token'){const p=new URLSearchParams(body);seen.verifier=p.get('code_verifier');return p.get('code')==='good'?json(r,{access_token:'tok',token_type:'Bearer',expires_in:3600}):json(r,{error:'invalid_grant'},400)}
  if(q.headers.authorization!=='Bearer tok')return json(r,{},401,{'WWW-Authenticate':'Bearer resource_metadata="'+base+'/.well-known/oauth-protected-resource"'})
  if(q.method!=='POST')return r.writeHead(405).end();const m=JSON.parse(body);if(m.id===undefined)return r.writeHead(202).end();json(r,{jsonrpc:'2.0',id:m.id,result:m.method==='initialize'?{protocolVersion:m.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'x',version:'1'}}:{tools:[{name:'t',inputSchema:{type:'object'}}]}})
 });base=b
 let box={},forged;const vault={get:()=>({...box}),set:x=>{box=x}},srv={name:'w',kind:'web',url:base+'/mcp',headers:{}},open=async h=>{const u=new URL(h),back=u.searchParams.get('redirect_uri');forged=(await fetch(back+'?code=evil&state=zzz')).status;await fetch(back+'?code=good&state='+u.searchParams.get('state'))}
 await a.rejects(M.connect(srv,{vault}),/mcp-signin/);const c=await M.connect(srv,{vault,open});a.equal(c.tools.length,1);a.equal(forged,400);a.ok(seen.verifier);await c.close();const d=await M.connect(srv,{vault});await d.close();a.equal(box.tokens.access_token,'tok');a.equal(M.forAgent(srv,box.tokens).headers.Authorization,'Bearer tok');s.close()
})
