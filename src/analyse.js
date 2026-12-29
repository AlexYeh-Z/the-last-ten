'use strict'
// Preserve the independent units: one matched block or one whole pack.
const book=require('./log')
function group(rows,key){
  const m=new Map()
  for(const row of rows){
    const id=key(row)
    if(!m.has(id))m.set(id,[])
    m.get(id).push(row)
  }
  return [...m.values()]
}
function inspectRun(rows,grip){
  const first=rows[0],last=rows.at(-1)
  const complete=first.trial===1&&first.left>=10&&last.left===last.out
  const seen=new Set()
  const out={kind:first.kind,arm:first.arm,series:first.series,start:first.left,
    end:last.left-last.out,complete,attempts:rows.length,positions_seen:0,first_try_clean:0,
    first_try_unresolved:0,retries:0,removed_in_multiples:0,first_lift:null,first_hidden:null,
    first_short:null,first_multi:null,first_torn:null,lower_in_ten:null,upper_in_ten:null}
  for(const r of rows){
    const s=book.score(r,grip)
    for(const [k,flag] of Object.entries({lift:r.lift,hidden:s.leader==='hidden',short:s.leader==='short',multi:s.multi,torn:r.tear})){
      const field='first_'+k
      if(out[field]===null&&flag)out[field]=r.left
    }
    // A two-sheet pull starting at 11 consumes one of the final ten.
    if(s.multi)out.removed_in_multiples+=Math.min(10,r.left)-Math.min(10,r.left-r.out)
    if(r.left>10)continue
    if(seen.has(r.left)){out.retries++;continue}
    seen.add(r.left)
    out.positions_seen++
    out.first_try_clean+=+(s.clean===true)
    out.first_try_unresolved+=+(s.clean===null)
  }
  if(complete){
    out.lower_in_ten=out.first_try_clean
    out.upper_in_ten=out.first_try_clean+out.first_try_unresolved
  }
  return out
}
function indicators(r,grip){
  const s=book.score(r,grip)
  return {clean:s.clean===null?null:+s.clean,lift:r.lift,multiple:+s.multi,tear:r.tear,
    tipMiss:['missing','na'].includes(s.leader)?null:+(s.leader!=='ready')}
}
function inspectBlock(rows,grip){
  const first=rows[0]
  const arms=new Set(rows.map(r=>r.arm))
  const ready=arms.size===4 && rows.length===4 && rows.every(r=>r.left===10)
  const out={kind:first.kind,series:first.series,complete:ready,contrasts:{}}
  if(!ready)return out
  const {A,B,C,D}=Object.fromEntries(rows.map(r=>[r.arm,indicators(r,grip)]))
  for(const k in A){
    const known=[A[k],B[k],C[k],D[k]].every(x=>x!==null)
    out.contrasts[k]=known?{
      mass:((B[k]-A[k])+(D[k]-C[k]))/2,
      gap:((C[k]-A[k])+(D[k]-B[k]))/2,
      interaction:(D[k]-C[k])-(B[k]-A[k])
    }:null
  }
  return out
}
function report(input,grip=20){
  const rows=book.validate(input)
  const groups=mode=>group(rows.filter(r=>r.mode===mode),r=>r.kind+'/'+r.series)
  const blocks=groups('bench').map(x=>inspectBlock(x,grip))
  const packs=groups('run').map(x=>inspectRun(x,grip))
  const contrasts=[]
  for(const kind of ['box','pack']){
    const set=blocks.filter(b=>b.kind===kind&&b.complete)
    if(!set.length)continue
    for(const metric of ['clean','lift','multiple','tear','tipMiss']){
      const known=set.map(b=>b.contrasts[metric]).filter(Boolean)
      const mean=k=>known.length?known.reduce((n,b)=>n+b[k],0)/known.length:null
      contrasts.push({kind,metric,blocks:known.length,omitted:set.length-known.length,
        mass:mean('mass'),gap:mean('gap'),interaction:mean('interaction')})
    }
  }
  return {grip_mm:grip,attempts:book.summary(rows,grip),blocks,contrasts,packs}
}
module.exports={report}
