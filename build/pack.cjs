// Puts the program into Electron.  node pack.cjs win | mac
const path=require('node:path'),fs=require('node:fs')
;(async()=>{
 const {packager}=await import('@electron/packager'),win=process.argv[2]==='win',dir=path.join(__dirname,'app'),v=require('./app/package.json').version
 for(const arch of win?['x64']:['arm64','x64'])await packager({dir,out:path.join(__dirname,'dist'),overwrite:true,name:'AutoQA',executableName:'AutoQA',appVersion:v,appCopyright:'AutoQA',asar:false,prune:false,electronVersion:'45.8.2',platform:win?'win32':'darwin',arch,
  protocols:[{name:'AutoQA',schemes:['autoqa']}],icon:path.join(__dirname,win?'icon.ico':'icon.icns'),
  ...(win?{win32metadata:{CompanyName:'AutoQA',FileDescription:'AutoQA',ProductName:'AutoQA','requested-execution-level':'asInvoker'}}:{appBundleId:'app.autoqa.desktop',appCategoryType:'public.app-category.developer-tools',extendInfo:{NSAppleEventsUsageDescription:'AutoQA presses buttons in the program that you chose to test.'}})})
 for(const d of fs.readdirSync(path.join(__dirname,'dist'))){const app=win?path.join(__dirname,'dist',d,'resources/app'):path.join(__dirname,'dist',d,'AutoQA.app/Contents/Resources/app');for(const f of ['main.cjs','service.json','engine','ui','node_modules/playwright-core'])if(!fs.existsSync(path.join(app,f)))throw Error('missing '+f)}
})().catch(e=>{console.error(e);process.exit(1)})
