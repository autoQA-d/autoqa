// Starts the finished program like a new person would and runs the built-in example, which has three planted bugs.
const [,,exe,shot]=process.argv,{_electron}=require('./app/node_modules/playwright-core')
;(async()=>{
 const errors=[],a=await _electron.launch({executablePath:exe,timeout:90000}),w=await a.firstWindow({timeout:90000});w.on('pageerror',e=>errors.push(e.message))
 await w.waitForSelector('#rail .nav',{timeout:60000});await w.evaluate(()=>aq.settings({lang:1}));await w.click('[data-a=sample]');await w.waitForSelector('.target');await w.click('[data-a=start]');await w.waitForSelector('.split',{timeout:180000});await w.waitForTimeout(500)
 const bugs=await w.evaluate(()=>countOf('fail')),server=await a.evaluate(({app})=>process.mainModule.require('fs').readFileSync(app.getAppPath()+'/service.json','utf8')).catch(()=>'?')
 await w.screenshot({path:shot});console.log(JSON.stringify({platform:process.platform,arch:process.arch,bugs,errors,server}));await a.evaluate(({app})=>app.exit(0)).catch(()=>{})
 if(bugs!==3||errors.length)process.exit(1);process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
