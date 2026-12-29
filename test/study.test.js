'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const scenes=require('../src/scenes')
const read=path=>fs.readFileSync(path,'utf8')
function table(name){
  const [header,...lines]=read(name+'.csv').trim().split('\n')
  const keys=header.split(',')
  assert.equal(new Set(keys).size,keys.length)
  return lines.map(line=>{
    const values=line.split(',')
    assert.equal(values.length,keys.length)
    return Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
  })
}
const data=name=>table('data/'+name)
const sum=(rows,k)=>rows.reduce((n,r)=>n+Number(r[k]),0)
test('the indexed film events use counts immediately before removal, including the tissue in hand',()=>{
  const raw=data('source-film'),pos=data('positions')
  assert.equal(raw.length,8)
  assert.deepEqual(raw.map(r=>r.id),pos.map(r=>r.id))
  assert.deepEqual(pos.filter(r=>r.lift_left).map(r=>+r.lift_left),[14,20,5,15])
  assert.deepEqual(pos.filter(r=>r.drop_left).map(r=>+r.drop_left),[21,18,53,32,36,46])
  for(const [i,r] of raw.entries()){
    for(const [source,derived] of [['first_drop_index','drop_left'],['lift_index','lift_left']]){
      assert.equal(pos[i][derived],r[source]?String(+r.sets-r[source]+1):'')
    }
    assert.equal(Boolean(r.first_drop_index),Number(r.drops)>0)
  }
  assert.deepEqual([sum(pos,'lift_inside_10'),sum(pos,'lift_inside_20'),sum(pos,'first_drop_inside_10')],[1,4,0])
  assert.deepEqual(pos.slice(4).map(r=>+r.separation_positions),[39,12,31,31])
})
test('retain the original product, opening and depletion denominators',()=>{
  const cartons=data('source-cartons'),tears=data('source-early-tears'),edges=data('source-edges'),towels=data('source-towels')
  assert.equal(sum(cartons,'boxes'),60)
  for(const r of cartons){
    assert.equal(+r.sets_per_box,200)
    assert.ok(Math.abs(+r.total_per_box-r.none_per_box-r.short_per_box)<1e-8)
  }
  assert.deepEqual(cartons.slice(0,2).map(r=>[r.window,+r.none_per_box,+r.short_per_box]),
    [['poly_slit',0,0],['plain_oval',7.8,4.6]])
  assert.equal(tears.length,10)
  assert.ok(tears.every(r=>+r.initial_sets===90&&+r.pulls_scored===20))
  for(const mill of ['1','2']){
    const match=cut=>tears.find(r=>r.mill===mill&&r.cut===cut&&r.oval==='current')
    assert.ok(+match('line').mean_tears_per_carton>+match('x').mean_tears_per_carton)
  }
  for(const shape of ['circle','triangle']){
    const pair=edges.filter(r=>r.shape===shape)
    assert.equal(pair.length,2)
    assert.equal(pair[0].area_mm2,pair[1].area_mm2)
    assert.equal(pair[0].thickness_mm,pair[1].thickness_mm)
    assert.ok(+pair.find(r=>r.edge==='rounded').mean_peak_gf<+pair.find(r=>r.edge==='square').mean_peak_gf)
  }
  assert.equal(towels.length,7)
  assert.ok(towels.every(r=>+r.towels===80))
  assert.ok(towels.some(r=>+r.extra_leaders_pct>0&&+r.multiple_dispense_pct===0))
  assert.ok(towels.some(r=>+r.extra_leaders_pct===0&&+r.multiple_dispense_pct>0))
})
test('every predecessor, successor and order slot is balanced within each format',()=>{
  const plan=table('examples/plan')
  assert.equal(plan.length,32)
  for(const kind of ['box','pack']){
    const rows=plan.filter(r=>r.kind===kind),transitions=new Set()
    for(const r of rows){
      assert.equal(+r.planned_left,10)
      assert.equal(+r.planned_mass_g,'BD'.includes(r.arm)?100:0)
      assert.equal(+r.max_approach_mm,'CD'.includes(r.arm)?20:0)
    }
    for(let i=1;i<=4;i++){
      const block=rows.filter(r=>+r.block===i).map(r=>r.arm)
      assert.equal(block.slice().sort().join(''),'ABCD')
      assert.equal(rows.filter(r=>+r.order===i).map(r=>r.arm).sort().join(''),'ABCD')
      for(let j=1;j<4;j++)transitions.add(block[j-1]+block[j])
    }
    assert.equal(transitions.size,12)
  }
})
test('both formats use unique settings, each with consistent matched contrasts',()=>{
  const cases=data('cases'),grid=data('grid'),stress=data('stress')
  assert.equal(cases.length,7776)
  assert.equal(new Set(cases.map(r=>r.kind+'-'+r.id)).size,cases.length)
  assert.equal(grid.length,32)
  assert.equal(stress.length,192)
  assert.equal(data('coverage').length,168)
  assert.equal(new Set(stress.map(r=>r.world)).size,12)
  for(const r of [...grid,...stress]){
    const n=r.kind==='box'?2592:5184
    assert.equal(+r.cases,n)
    assert.equal(+r.gained+(+r.lost)+(+r.same),n)
    assert.equal(+r.no_tip+(+r.short_tip)+(+r.ready_positions),9*n)
    assert.ok(+r.both_all<=Math.min(+r.base_all,+r.feed_all))
    assert.ok(+r.joint_positions<=Math.min(+r.base_positions,+r.ready_positions+n))
    if(r.angle==='30'&&r.arm==='A')assert.equal(+r.same,n)
  }
  for(const kind of ['box','pack']){
    const arms=grid.filter(r=>r.kind===kind&&r.angle==='0')
    const [a,b,c,d]='ABCD'.split('').map(k=>arms.find(r=>r.arm===k))
    assert.equal(a.base_positions,c.base_positions)
    assert.equal(b.base_positions,d.base_positions)
    assert.equal(a.ready_positions,b.ready_positions)
    assert.equal(c.ready_positions,d.ready_positions)
    const adverse=stress.find(r=>r.kind===kind&&r.angle==='0'&&r.arm==='A'&&r.world==='redirect_down')
    assert.equal(+adverse.lost,kind==='box'?36:306)
  }
})
test('moving diagrams have a recoverable row per count, side and scene',()=>{
  const rows=data('films')
  assert.equal(rows.length,80)
  for(const scene of scenes)for(const side of ['left','right']){
    const series=rows.filter(r=>r.name===scene.name&&r.side===side)
    assert.deepEqual(series.map(r=>+r.left),[10,9,8,7,6,5,4,3,2,1])
    assert.equal(series.at(-1).feed,'last')
    assert.equal(series.at(-1).leader_mm,'')
    assert.ok(series.slice(0,-1).every(r=>r.leader_mm!==''))
  }
})
