'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const launch=require('../tools/browser-env')
const M=require('../src/model'),log=require('../src/log')
const root=path.resolve(__dirname,'..')
const audit=process.argv.includes('--capture')
const dir=path.join(root,'.impeccable/review')
const binary=path.join(root,'index.html')
async function set(page,id,n) {
  await page.locator('#'+id).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))},n)
}
async function save(p,name,fullPage=false){
  if(!audit)return
  await p.screenshot({path:path.join(dir,name+'.png'),fullPage})
}
async function download(page,id){
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)])
  return fs.readFileSync(await file.path(),'utf8')
}
async function start(){
  const browser=await launch(),issues=[]
  if(audit)fs.mkdirSync(dir,{recursive:true})
  try{
    for(const [width,height] of [[320,680],[390,844],[768,1024],[1024,780],[1360,920]]){
      const page=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:width===390?'reduce':'no-preference'})
      page.setDefaultTimeout(5500)
      page.on('pageerror',e=>issues.push(e.message))
      page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
      page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))issues.push(r.url())})
      await page.goto(pathToFileURL(binary).href)
      await page.evaluate(()=>document.fonts.ready)
      const screen=width===390?'mobile':width===1360?'desktop':null
      for(const zh of [false,true]){
        if(zh)await page.click('#lang')
        if(screen){
          await save(page,(zh?'zh-':'')+screen)
          await save(page,(zh?'zh-':'')+screen+'-full',true)
        }
        assert.match(await page.locator('h1').innerText(),zh?/最后十抽/:/Last Ten/)
        assert.equal(await page.locator('#readings b').count(),8)
        assert.match(await page.locator('#readings').innerText(),/27 mm/)
        assert.match(await page.locator('#boundary').innerText(),zh?/保持在 50 g/:/stays at 50 g/)
        assert.match(await page.locator('#explain article').nth(2).innerText(),zh?/其中一张撕破/:/even if one tore/)
        if(width<=390){
          const sc=page.locator('#strip .scroll')
          for(const end of [false,true]){
            const dims=await sc.evaluate((e,end)=>{
              e.scrollLeft=end?e.scrollWidth:0
              const rect=e.getBoundingClientRect()
              const entries=Array.from(e.querySelectorAll('tbody tr'))
              return entries.map(row=>{
                const first=row.cells[0].getBoundingClientRect()
                const marker=row.cells[end?10:1].getBoundingClientRect()
                return [rect.left,first.left,first.right,marker.left,marker.right,rect.right]
              })
            },end)
            for(const [a,b,c,d,e,f] of dims)assert.ok(a<=b+.5&&c<=d+1&&e<=f+1,JSON.stringify(dims))
            if(audit)await sc.screenshot({path:path.join(dir,'rail-'+width+'-'+(zh?'zh':'en')+'-'+(end?'end':'start')+'.png')})
          }
          await sc.evaluate(e=>e.scrollLeft=0)
          await page.evaluate(()=>scrollTo(0,0))
        }
        for(const kind of ['box','pack']){
          await page.click('[data-kind='+kind+']')
          if(screen&&kind==='pack')await save(page,(zh?'zh-':'')+'pack-'+screen)
          await page.locator('#assumptions summary').click()
          assert.equal(await page.locator('#ctl-follow').isVisible(),kind==='pack')
          for(const input of ['ctl-from','ctl-angle','ctl-add','ctl-close','ctl-force','ctl-grip','ctl-reach','ctl-gap20','ctl-friction']){
            for(const side of ['max','min']){
              const value=await page.locator('#'+input).getAttribute(side)
              await set(page,input,value)
              const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
              assert.ok(overflow<=1,[width,kind,input,overflow].join(' '))
            }
          }
          await page.click('#default')
          await page.locator('#assumptions summary').click()
          await set(page,'step',19)
          assert.match(await page.locator('#readings').innerText(),zh?/无下一张/:/No next tip/)
          await page.locator('button[data-at="2"]').click()
          assert.equal(await page.inputValue('#step'),'18')
          await page.click('#comparePull')
          assert.equal(await page.inputValue('#ctl-from'),'30')
          const csv=await download(page,'saveModel')
          assert.equal(csv.trim().split('\n').length,41)
          assert.ok(csv.includes(kind))
          const ref=M.law({...M.preset(kind),angle:30})(10)
          assert.ok(csv.includes(String(+ref.need.toFixed(6))))
          await page.click('#default')
        }
        await page.click('[data-kind=box]')
        await set(page,'ctl-range',10)
        const cap=await page.locator('#captured').innerText()
        assert.match(cap,zh?/0 \/ 6.*1 \/ 4/:/0 of 6.*1 of 4/)
        await set(page,'ctl-range',60)
        assert.match(await page.locator('#captured').innerText(),zh?/6 \/ 6.*4 \/ 4/:/6 of 6.*4 of 4/)
        await set(page,'ctl-range',20)
        await page.evaluate(()=>scrollTo(0,0))
      }
      await page.click('#lang')
      await page.click('#play')
      await page.waitForFunction(()=>document.querySelector('#step').value==='11')
      await page.click('#play')
      assert.match(await page.locator('#play').innerText(),/Play/)
      await page.focus('#step');await page.keyboard.press('ArrowRight')
      assert.equal(await page.inputValue('#step'),'12')
      await page.click('nav a[href="#record"]')
      const fill=async (k,v)=>page.locator('[name="'+k+'"]').fill(v)
      const select=async (k,v)=>page.locator('[name="'+k+'"]').selectOption(v)
      await page.click('#entry button')
      assert.match(await page.locator('#message').innerText(),/whole count/)
      await fill('out','1');await select('tear','0');await select('lift','0');await select('assist','0')
      await fill('next_mm','20');await fill('slide_mm','0')
      await page.click('#entry button')
      assert.match(await page.locator('#message').innerText(),/Total attempts 1/)
      await page.fill('#fieldGrip','21')
      assert.equal(await page.locator('#logsummary tbody td').nth(2).innerText(),'0')
      await page.fill('#fieldGrip','20')
      assert.equal(await page.locator('#logsummary tbody td').nth(2).innerText(),'1')
      await fill('out','1');await page.check('#unsure')
      assert.ok(await page.locator('[name=next_mm]').isDisabled())
      await fill('out','0')
      assert.ok(!await page.isChecked('#unsure'))
      const example=path.join(root,'examples/synthetic.csv')
      await page.setInputFiles('#file',example)
      await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Total attempts 11'))
      await page.setInputFiles('#file',example)
      await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('already exists'))
      const stored=await download(page,'export')
      assert.equal(log.read(stored).length,11)
      assert.deepEqual(log.read(stored).slice(1),log.read(fs.readFileSync(example,'utf8')))
      if(screen){
        await page.locator('#logbuttons').scrollIntoViewIfNeeded()
        await save(page,'log-'+screen)
      }
      await page.click('#undo')
      assert.equal(log.read(await download(page,'export')).length,1)
      page.once('dialog',d=>d.dismiss());await page.click('#clear')
      assert.ok(await page.locator('#export').isEnabled())
      page.once('dialog',d=>d.accept());await page.click('#clear')
      assert.ok(await page.locator('#export').isDisabled())
      await select('mode','run');await select('kind','pack')
      await fill('left','2');await fill('out','1')
      await select('lift','1');await select('assist','0');await select('tear','0')
      await fill('next_mm','0')
      await page.click('#entry button')
      assert.equal(await page.inputValue('[name=left]'),'1')
      await fill('out','1')
      assert.ok(await page.locator('[name=next_mm]').isDisabled())
      await select('lift','0');await select('assist','0');await select('tear','0')
      await page.click('#entry button')
      const finalRun=await download(page,'export')
      assert.equal(log.read(finalRun)[1].next_mm,null)
      await page.click('#undo')
      assert.equal(await page.inputValue('[name=left]'),'1')
      assert.equal(await page.inputValue('[name=trial]'),'3')
      assert.equal(await page.inputValue('[name=out]'),'1')
      await page.click('#entry button')
      assert.equal(await download(page,'export'),finalRun)
      await page.click('#undo');await page.click('#undo')
      assert.equal(await page.inputValue('[name=left]'),'2')
      assert.equal(await page.inputValue('[name=trial]'),'2')
      assert.equal(await page.inputValue('[name=next_mm]'),'0')
      await page.check('#unsure');await page.click('#entry button');await page.click('#undo')
      assert.equal(await page.isChecked('#unsure'),true)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      assert.ok(await page.evaluate(()=>!localStorage.length&&!sessionStorage.length))
      assert.deepEqual(issues,[])
      console.log(width+' × '+height+' | EN + 中文 | two formats, 40 positions in CSV, log, motion, network OK')
      await page.close()
    }
  }finally{await browser.close()}
}
start().catch(e=>{console.error(e);process.exitCode=1})
