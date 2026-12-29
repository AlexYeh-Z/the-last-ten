'use strict'
// Narrow CSV dialect. No quoting, free text, formulas, implicit zeros or hidden rows.
const Logbook=(()=>{
  const keys='mode series trial kind arm left mass_g gap_mm angle_deg out tear lift slide_mm next_mm assist'.split(' ')
  const header=keys.join(',')
  const codes=['field','mode','series','kind','arm','trial','left','mass_g','gap_mm','angle_deg','out',
    'tear','lift','slide_mm','next_mm','assist','duplicate','sequence','header','empty','size','grip']
  function fail(code,line){
    const e=new Error((line?'Line '+line+' / ':'')+code)
    e.code=code;e.line=line
    throw e
  }
  const asString=x=>String(x??'').trim()
  function parse(row,line){
    if(!row||typeof row!=='object')fail('field',line)
    const r={}
    function pick(k,arr){
      const v=asString(row[k])
      if(!arr.includes(v))fail(k,line)
      r[k]=v
    }
    function num(k,min,max,integer=false,optional=false){
      const s=asString(row[k])
      if(!s&&optional){r[k]=null;return}
      if(!/^(?:0|[1-9]\d{0,5})(?:\.\d{1,3})?$/.test(s)||+s<min||+s>max||
        (integer&&!Number.isInteger(+s)))fail(k,line)
      r[k]=+s
    }
    pick('mode',['bench','run'])
    r.series=asString(row.series)
    if(!/^[A-Za-z][A-Za-z0-9_-]{0,23}$/.test(r.series))fail('series',line)
    num('trial',1,99999,true)
    pick('kind',['box','pack']);pick('arm',['A','B','C','D'])
    num('left',1,5000,true)
    num('mass_g',0.01,5000,false,true)
    num('gap_mm',0,500,false,true)
    num('angle_deg',0,90,false,true)
    num('out',0,r.left,true)
    num('tear',0,1,true);num('lift',0,1,true)
    num('slide_mm',0,2000,false,true)
    if(r.out===0||r.out===r.left){
      if(asString(row.next_mm)!=='')fail('next_mm',line)
      r.next_mm=null
    }else if(asString(row.next_mm)==='?') r.next_mm='?'
    else num('next_mm',0,500)
    num('assist',0,1,true)
    return r
  }
  function validate(rows) {
    if(!Array.isArray(rows)||rows.length>5000)fail('size')
    const seen=new Set(),last=new Map()
    return rows.map((input,i)=>{
      const r=parse(input,i+2)
      const id=[r.mode,r.kind,r.series].join('/')
      const key=id+'/'+r.trial
      if(seen.has(key))fail('duplicate',i+2)
      seen.add(key)
      if(r.mode==='run'){
        const prev=last.get(id)
        if(prev&& (r.trial!==prev.trial+1||r.left!==prev.left-prev.out||r.arm!==prev.arm))fail('sequence',i+2)
        last.set(id,r)
      }
      return r
    })
  }
  function read(s){
    if(typeof s!=='string'||s.length>1500000)fail('size')
    const [head,...lines]=s.replace(/^\uFEFF/,'').replace(/\r?\n$/,'').split(/\r?\n/)
    if(head!==header)fail('header',1)
    if(!lines.length)fail('empty',2)
    return validate(lines.map((line,i)=>{
      const cells=line.split(',')
      if(cells.length!==keys.length)fail('field',i+2)
      return Object.fromEntries(keys.map((k,j)=>[k,cells[j]]))
    }))
  }
  function write(rows){
    return [header,...validate(rows).map(r=>keys.map(k=>r[k]??'').join(','))].join('\n')+'\n'
  }
  function score(row,grip=20) {
    if(!Number.isFinite(grip)||grip<1||grip>120)fail('grip')
    const r=parse(row)
    const leader=r.next_mm===null?'na':r.next_mm==='?'?'missing':r.next_mm===0?'hidden':r.next_mm<grip?'short':'ready'
    const clean=r.out!==1||r.tear||r.lift||r.assist ? false :
      leader==='missing'?null:leader==='na'||leader==='ready'
    const steady=clean===false||r.slide_mm>5?false:clean===null||r.slide_mm===null?null:true
    return {leader,clean,steady,multi:r.out>1}
  }
  function summary(input,grip=20) {
    const rows=validate(input)
    const groups=new Map()
    for(const r of rows){
      const tag=r.mode+'/'+r.kind+'/'+r.arm
      if(!groups.has(tag))groups.set(tag,{mode:r.mode,kind:r.kind,arm:r.arm,trials:0,clean:0,
        unknown:0,lifts:0,multi:0,torn:0,no_out:0,assisted:0,hidden:0,short:0,ready:0,missing:0,na:0,
        steady:0,steady_unknown:0})
      const g=groups.get(tag),s=score(r,grip)
      g.trials++
      g.clean+=+(s.clean===true);g.unknown+=+(s.clean===null)
      g.lifts+=r.lift;g.multi+=+s.multi;g.torn+=r.tear;g.no_out+=+(r.out===0);g.assisted+=r.assist
      g[s.leader]++
      g.steady+=+(s.steady===true);g.steady_unknown+=+(s.steady===null)
    }
    return [...groups.values()].sort((a,b)=>{
      const tag=r=>r.mode+r.kind+r.arm
      return tag(a)<tag(b)?-1:tag(a)>tag(b)?1:0
    })
  }
  return {keys,codes,header,parse,read,write,validate,score,summary}
})()
if(typeof module!=='undefined')module.exports=Logbook
