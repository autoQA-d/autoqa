'use strict'
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {make,playwright,selenide,scenarios}=require('../engine/autotest.cjs'),{detect}=require('../engine/code.cjs')
const text='# Вход\nвведи "a@b.c" в "Почта"\nнажми "Войти" №2\nпроверь, что нет "Ошибка"\nвздор\n\nнажми "Enter"\nпроверь "Готово"'
test('scenarios in plain words become Playwright and Selenide tests',()=>{
 const l=scenarios(text,'Мой'),p=playwright(l,'https://a.b/x'),s=selenide(l,'https://a.b/x');a.deepEqual(l.map(x=>x.name),['Вход','Мой 2'])
 for(const x of ['goto("/x")','field(page, "Почта").fill("a@b.c")','control(page, "Войти", 2).click()','toHaveCount(0)','// TODO: вздор','keyboard.press("Enter")'])a.ok(p.includes(x),x);for(const x of ['open("/x")','field("Почта").setValue("a@b.c")','control("Войти", 2).click()','shouldNotHave(text("Ошибка"))','Keys.ENTER'])a.ok(s.includes(x),x)
})
test('a second export keeps the first; the project check finds both',()=>{
 const r=fs.mkdtempSync(path.join(os.tmpdir(),'aq-a-')),o={text,url:'https://a.b/x',name:'N'};fs.writeFileSync(path.join(r,'package.json'),'{"scripts":{"test":"node --test"}}');make(r,'playwright',o);a.match(make(r,'playwright',o).file,/scenario2\.spec\.ts$/);const j=make(r,'selenide',o);a.match(j.file,/ScenarioTest\.java$/);a.match(fs.readFileSync(path.join(r,make(r,'selenide',o).file),'utf8'),/class Scenario2Test/)
 a.match(fs.readFileSync(path.join(r,'autotests/selenide/src/test/java/autoqa/Ui.java'),'utf8'),/Selenide\.\$\$x;[^]*return \$\$\(CONTROLS\)/);a.deepEqual(detect(r).map(x=>x.kind),['JavaScript','Playwright','Maven'])
})
