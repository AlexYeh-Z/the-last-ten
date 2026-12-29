'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const log=require('../src/log')
const {report}=require('../src/analyse')
const base={mode:'bench',series:'Set_1',trial:1,kind:'box',arm:'A',left:10,
  mass_g:46.5,gap_mm:53,angle_deg:0,out:1,tear:0,lift:0,slide_mm:0,next_mm:20,assist:0}
const row=change=>({...base,...change})
const run=(changes={})=>row({mode:'run',kind:'pack',...changes})
const error=(fn,code)=>assert.throws(fn,e=>e.code===code)

test('a torn multiple that lifts the pack and hides the next tip counts in all four columns',()=>{
  const r=row({out:2,tear:1,lift:1,next_mm:0})
  const [g]=log.summary([r])
  assert.deepEqual([g.trials,g.multi,g.torn,g.lifts,g.hidden,g.clean],[1,1,1,1,1,0])
  assert.equal(log.score(r).steady,false)
})
test('tip thresholds and lateral travel have separate effects',()=>{
  assert.deepEqual(log.score(row({slide_mm:5})),{leader:'ready',clean:true,steady:true,multi:false})
  assert.equal(log.score(row({slide_mm:5.01})).steady,false)
  assert.equal(log.score(row({slide_mm:5.01})).clean,true)
  assert.equal(log.score(row(),20.1).leader,'short')
  assert.equal(log.score(row({slide_mm:null})).steady,null)
  assert.equal(log.score(row({assist:1})).clean,false)
  for(const grip of [0,121,NaN])error(()=>log.score(base,grip),'grip')
})
test('unknown length is distinct from a hidden tip and from no opportunity',()=>{
  assert.equal(log.score(row({next_mm:'?'})).clean,null)
  assert.equal(log.score(row({next_mm:'?',tear:1})).clean,false)
  assert.equal(log.score(row({next_mm:'?',slide_mm:6})).steady,false)
  assert.equal(log.score(row({next_mm:0})).clean,false)
  assert.equal(log.score(row({out:0,next_mm:null})).clean,false)
  assert.equal(log.score(row({left:1,next_mm:null})).clean,true)
  assert.equal(log.score(row({left:2,out:2,next_mm:null})).leader,'na')
  for(const change of [{next_mm:''},{next_mm:null},{left:1},{out:0},{out:10,next_mm:'?'}]){
    error(()=>log.parse(row(change)),'next_mm')
  }
})
test('strict CSV preserves missing inputs, tolerates BOM and Windows line endings',()=>{
  const s=fs.readFileSync('examples/synthetic.csv','utf8')
  assert.equal(fs.readFileSync('examples/blank.csv','utf8'),log.header+'\n')
  const rows=log.read('\ufeff'+s.replaceAll('\n','\r\n'))
  assert.equal(rows.length,10)
  assert.equal(log.write(rows),s)
  assert.deepEqual(log.read(log.write(rows)),rows)
  const [a,b]=log.summary(rows)
  assert.deepEqual([a.kind,a.arm,b.kind,b.arm],['box','A','box','B'])
  assert.equal(log.summary(rows).at(-1).unknown,1)
})
test('reject duplicate keys, invalid fields, missing rows and spreadsheet formulas',()=>{
  for(const [key,value] of Object.entries({mode:'test',kind:'carton',series:'=1+1',arm:'AA',
    left:0,out:11,tear:2,lift:-1,slide_mm:2001,next_mm:'-',angle_deg:91,gap_mm:'1e3',
    mass_g:'4.0001',trial:1.5,assist:'no'}))error(()=>log.validate([row({[key]:value})]),key)
  error(()=>log.write([base,base]),'duplicate')
  error(()=>log.read(log.header+'\n'),'empty')
  error(()=>log.read('wrong\n'),'header')
  error(()=>log.read(log.write([base])+'\n'),'field')
  error(()=>log.read('x'.repeat(1500001)),'size')
  error(()=>log.validate(Array(5001).fill(base)),'size')
})
test('continuous records enforce count, arm and attempt independently for interleaved packs',()=>{
  const one=run(),two=run({trial:2,left:9})
  const other=run({series:'Another'})
  assert.equal(log.validate([one,other,two]).length,3)
  for(const c of [{left:8},{trial:3},{arm:'D'}])error(()=>log.validate([one,{...two,...c}]),'sequence')
  error(()=>log.validate([run({left:1,next_mm:null}),two]),'sequence')
})
test('a double at eleven consumes the first of ten, a retry cannot restore a missed count',()=>{
  const rows=[run({left:11,out:2,lift:1}),run({left:9,out:0,trial:2,next_mm:null,tear:1})]
  for(let n=9;n>0;n--)rows.push(run({left:n,trial:12-n,next_mm:n===1?null:n===6?'?':25}))
  const [p]=report(rows).packs
  assert.equal(p.complete,true)
  assert.deepEqual([p.positions_seen,p.attempts,p.retries,p.removed_in_multiples],[9,11,1,1])
  assert.deepEqual([p.first_multi,p.first_lift,p.first_torn],[11,11,9])
  assert.deepEqual([p.first_try_clean,p.first_try_unresolved,p.lower_in_ten,p.upper_in_ten],[7,1,7,8])
  for(const partial of [rows.slice(1),rows.slice(0,-1)]){
    const [q]=report(partial).packs
    assert.equal(q.complete,false)
    assert.equal(q.upper_in_ten,null)
    assert.equal(q.lower_in_ten,null)
  }
})
test('a ten-sheet multiple can empty the pack with no clean first tries',()=>{
  const [p]=report([run({out:10,next_mm:null})]).packs
  assert.deepEqual([p.removed_in_multiples,p.positions_seen,p.upper_in_ten],[10,1,0])
})
test('factorial comparisons use complete blocks and omit only the unresolved metric',()=>{
  const block=Array.from('BDAC',(arm,i)=>row({trial:i+1,arm,lift:+'AC'.includes(arm),next_mm:'AB'.includes(arm)?0:20}))
  const missing=block.map(r=>({...r,series:'Set_2',next_mm:r.arm==='A'?'?':r.next_mm}))
  const partial=block.slice(0,3).map(r=>({...r,series:'Partial'}))
  const result=report([...block,...missing,...partial])
  assert.deepEqual(result.blocks.map(b=>b.complete),[true,true,false])
  const pick=key=>result.contrasts.find(x=>x.metric===key)
  assert.deepEqual(pick('clean'),{kind:'box',metric:'clean',blocks:2,omitted:0,mass:.5,gap:.5,interaction:1})
  assert.equal(pick('lift').mass,-1)
  assert.equal(pick('tipMiss').gap,-1)
  assert.equal(pick('tipMiss').omitted,1)
  for(const change of [{left:11},{arm:'A'}])assert.equal(report([{...block[0],...change},...block.slice(1)]).blocks[0].complete,false)
})
