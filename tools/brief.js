'use strict'
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const launch=require('./browser-env'),m=require('../src/model'),plate=require('../site/plate')
const root=path.resolve(__dirname,'..')
const read=name=>fs.readFileSync(path.join(root,name))
function calibration(){
  let d='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 172 32" fill="#123344" font-family="Arial" font-size="3.5">'
  d+='<rect x="3" y="7" width="20" height="9" fill="#cce8df"/><path d="M3 16H103" stroke="#123344" stroke-width=".4"/>'
  for(let i=0;i<=100;i++){
    d+='<path d="M'+(i+3)+' 16v-'+(i%10===0?9:i%5===0?6:3)+'" stroke="#123344" stroke-width=".24"/>'
    if(i%10===0)d+='<text x="'+(i+3)+'" y="21" text-anchor="middle">'+i+'</text>'
  }
  d+='<text x="3" y="29">Millimetres</text><path d="M130 3V29H164M130 29L145.01 3" stroke="#123344" stroke-width=".5" fill="none"/><path d="M130 12A17 17 0 0 1 138.5 14.28" stroke="#08705d" fill="none" stroke-width=".6"/><text x="134" y="9">30°</text></svg>'
  return d
}
async function brief(){
  const a=m.preset('box'),b={...a,close:20,add:100}
  const page=read('site/brief.html').toString('utf8')
    .replace('font:source','data:font/woff2;base64,'+read('site/SourceSerif4-Regular.woff2').toString('base64'))
    .replace(/chart:([a-z-]+)/g,(_,name)=>'data:image/svg+xml;base64,'+read('figures/'+name+'.svg').toString('base64'))
    .replace('@@BEFORE@@',plate.figure(a,m.law(a)(10),0,false,1,'pre',true))
    .replace('@@AFTER@@',plate.figure(b,m.law(b)(10),1,false,1,'post',true))
    .replace('@@RULER@@',calibration())
  const rows=read('examples/plan.csv').toString('utf8').trim().split('\n').slice(1,17).map(x=>x.split(',').slice(1,4))
  const browser=await launch()
  try{
    const tab=await browser.newPage({offline:true,viewport:{width:794,height:1123}})
    await tab.emulateMedia({media:'print'})
    await tab.setContent(page,{waitUntil:'load'})
    const {checks,cells}=await tab.evaluate(async rows=>{
      const cells=[],pages=Array.from(document.querySelectorAll('section'))
      for(const [i,p] of pages.entries()){
        p.querySelector('header').innerHTML='<span>The Last Ten</span><span>'+p.dataset.name+'</span>'
        p.querySelector('footer').innerHTML='<span>AlexYeh-Z / the-last-ten&nbsp; &nbsp; · &nbsp; &nbsp;v1.0.0</span><span>'+String(i+1).padStart(2,'0')+' &nbsp; / &nbsp; '+pages.length+'</span>'
      }
      const fields={
        bench_kind:['Package: box or pack','box',4],bench_series:['ID prefix for four bench blocks','Bench',16],
        run_kind:['Package: box or pack','pack',4],run_series:['Continuous run ID','Run1',20],
        run_arm:['Condition A to D','A',1],run_trial:['First attempt number','1',5]
      }
      const refs=[]
      for(const id of ['bench','run']){
        const p=document.getElementById(id),body=p.querySelector('tbody')
        for(const field of p.querySelectorAll('[data-field]')){
          refs.push([field,field.dataset.field,...fields[field.dataset.field]])
        }
        const fresh=id==='bench'
        for(let i=0;i<(fresh?16:20);i++){
          const tr=body.insertRow(),num=i+1
          for(const val of fresh?rows[i]:[num])tr.insertCell().textContent=val
          const b=fresh&&'BD'.includes(rows[i][2])
          const c=fresh&&'CD'.includes(rows[i][2])
          const columns=[
            ['mass_g','Total mass in grams',fresh?(b?'146.5':'46.5'):String(29-i),6],
            ['gap_mm','Gap in mm',fresh?(c?'33':'53'):'12',6],['angle_deg','Angle from vertical','0',5],
            ['out','Sheets removed','1',3],['tear','Torn, 0 or 1','0',1],['lift','Base lift, 0 or 1','0',1],
            ['slide_mm','Slide in mm','1',5],['next_mm','Next tip in mm, ? if unknown',fresh?(c?'27':'7'):(i===19?'':'23'),5],
            ['assist','Assisted, 0 or 1','0',1]]
          if(!fresh)columns.unshift(['left','Tissues left',String(20-i),4])
          for(const [k,label,value,max] of columns){
            const key=id+'_'+num+'_'+k
            refs.push([tr.insertCell(),key,id+' row '+num+' / '+label,value,max])
          }
        }
      }
      await document.fonts.ready
      await Promise.all(Array.from(document.images,im=>im.decode()))
      for(const [elem,key,description,example,limit] of refs){
        const parent=elem.closest('section'),origin=parent.getBoundingClientRect(),rect=elem.getBoundingClientRect()
        cells.push({page:pages.indexOf(parent),key,description,example,limit,
          rect:[rect.x-origin.x,rect.y-origin.y,rect.width,rect.height]})
      }
      return {cells,checks:pages.map((p,i)=>({
        page:i+1,free:Math.floor(p.querySelector('footer').getBoundingClientRect().top-p.querySelector('article').getBoundingClientRect().bottom),
        overflow:p.scrollWidth>p.clientWidth+1}))}
    },rows)
    console.table(checks)
    if(checks.length!==9||checks.some(x=>x.overflow||x.free<9))throw Error('Review the print margins.')
    const raw=await tab.pdf({format:'A4',printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
    const dir=path.join(root,'output/pdf')
    const data=execFileSync(process.env.PYTHON||'python3',[path.join(__dirname,'forms.py'),JSON.stringify(cells),...(process.argv.includes('--proof')?['--proof']:[])],
      {input:raw,maxBuffer:20*1024*1024})
    fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'the-last-ten.pdf'),data)
    console.log('Wrote',data.length,'bytes.',cells.length,'fields tested on blank and filled copies.')
  }finally{await browser.close()}
}
brief().catch(e=>{console.error(e);process.exitCode=1})
