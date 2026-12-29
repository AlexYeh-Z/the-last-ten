'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const M=require('../src/model')
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,String(a)+' differs from '+b)
const at=(over={},kind='box',n=10)=>M.law({...M.preset(kind),...over})(n)

test('A through D separate the mass from the gap in each ten-left example',()=>{
  for(const [kind,rows] of [
    ['box',[[-3.5,7,false],[96.5,7,false],[-3.5,27,false],[96.5,27,true]]],
    ['pack',[[-32.5,47.25,false],[67.5,47.25,true],[-32.5,56.25,false],[67.5,56.25,true]]]
  ]){
    rows.forEach(([margin,leader,both],i)=>{
      const r=at({add:(i%2)*100,close:i>=2?20:0},kind)
      close(r.margin,margin)
      close(r.leader,leader)
      assert.equal(r.joint,both)
      assert.equal(r.limiting,'lift')
      assert.equal(r.close,i<2?0:kind==='box'?20:9)
    })
  }
})
test('at exact mass equality the screen requires positive reserve',()=>{
  const r=at({add:3.5})
  close(r.need,50)
  assert.equal(r.margin,0)
  assert.equal(r.base,false)
  assert.equal(r.addNeed,0)
  assert.equal(at({add:3.501}).base,true)
  assert.equal(at({force:0}).base,true)
})
test('30° requires a horizontal reaction and can slide before lifting',()=>{
  const r=at({angle:30,add:18.5})
  close(r.mass,65)
  close(r.need,50*(1+Math.sqrt(3)/2))
  assert.equal(r.base,false)
  assert.equal(r.limiting,'slide')
  assert.equal(at({angle:30,force:26.79}).need<50,true)
  assert.equal(at({angle:30,force:26.8}).need>50,true)
})
test('edge reactions decide on tall, eccentric and exact tie cases',()=>{
  const tall=at({angle:30,gap20:120})
  assert.equal(tall.limiting,'edge')
  close(tall.need,50*Math.sqrt(3)/2+63)
  const off=at({offset:25})
  assert.equal(off.limiting,'edge')
  close(off.need,75)
  assert.equal(at({angle:30,gap20:94}).limiting,'tie')
})
test('a fixed shelf leaves the rigid outlet at its original height',()=>{
  for(const n of [20,10,2,1]){
    const a=at({},'box',n),c=at({close:20},'box',n)
    close(a.height,56)
    close(c.height,a.height)
    close(a.gap-c.gap,20)
    close(at({follow:1},'pack',n).gap,12)
  }
  close(at({close:50},'pack',20).gap,3)
  close(at({close:50},'box',20).gap,3)
})
test('the final sheet has no successor, the penultimate still has one',()=>{
  const a=at({reach:0,add:100},'box',1)
  assert.equal(a.feed,'last')
  for(const key of ['leader','handoff','closeNeed'])assert.equal(a[key],null)
  assert.equal(a.joint,true)
  const b=at({reach:0,add:100},'box',2)
  assert.equal(b.feed,'none')
  assert.equal(b.leader,0)
  assert.equal(b.joint,false)
  assert.equal(at({reach:73}).feed,'ready')
  assert.equal(at({reach:72.999}).feed,'short')
  assert.equal(at({reach:53}).feed,'none')
})
test('ten independent starts give ten support checks and nine tip checks',()=>{
  const rows=M.scan({...M.preset('box'),add:100})
  assert.deepEqual(rows.map(x=>x.n),Array.from({length:20},(_,i)=>20-i))
  const s=M.summarize(rows)
  assert.deepEqual([s.positions,s.opportunities,s.support,s.ready,s.both],[10,9,10,0,1])
  close(s.shorten,15.4)
  close(s.critical,50-138.85)
  const high=M.summarize(M.scan({...M.preset('box'),add:100,close:20}))
  assert.deepEqual([high.ready,high.both,high.shorten],[9,10,0])
})
test('the load can decay at the end or change when redirected',()=>{
  close(at({decay:.5},'pack',1).load,25)
  close(at({decay:-1},'box',1).load,100)
  close(at({decay:1},'box',20).load,50)
  close(at({angle:30,redirect:-1}).load,50*Math.exp(-Math.PI/6))
})
test('count bounds allow every overlap, from nested to disjoint',()=>{
  assert.deepEqual(M.bounds(10,[2,3,1]),[4,7])
  assert.deepEqual(M.bounds(10,[7,8]),[0,2])
  assert.deepEqual(M.bounds(9,[0,0]),[9,9])
  for(const bad of [[],[10],[-1],[NaN],[1.2],null])assert.throws(()=>M.bounds(9,bad),RangeError)
})
test('invalid inputs are rejected before state can propagate',()=>{
  for(const bad of ['bag','constructor','__proto__'])assert.throws(()=>M.preset(bad),RangeError)
  for(const change of [{friction:0},{half:0},{offset:51},{angle:86},{gap20:2.9},
    {force:NaN},{shell:Infinity},{follow:.2},{sheet:'1'},{decay:-1.1}]){
    assert.throws(()=>at(change),RangeError)
  }
  for(const n of [0,1.5,21,NaN])assert.throws(()=>at({},'pack',n),RangeError)
})

test('near and far offsets counteract or reinforce the moment of an inclined pull',()=>{
  for(const angle of [0,15,30,45,70]){
    const a=angle*Math.PI/180
    const X=50*Math.sin(a),V=50*Math.cos(a)
    for(const offset of [-50,-25,0,25,50]){
      const state=at({angle,offset,friction:2,gap20:110})
      // Balance moments around each endpoint as if the other end had just left the table.
      const aboutNear=((50-offset)*V+116*X)/50
      const aboutFar=((50+offset)*V-116*X)/50
      close(state.need,Math.max(V+X/2,aboutNear,aboutFar))
    }
  }
  const need=(offset,angle)=>at({angle,offset,friction:1}).need
  close(need(-25,0),need(25,0))
  assert.ok(need(25,30)<need(-25,30))
  assert.throws(()=>at({offset:-51}),RangeError)
})
