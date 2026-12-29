'use strict'
const fs=require('node:fs'),path=require('node:path')
const M=require('../src/model')
const home=path.resolve(__dirname,'..')
const root=process.env.STUDY_OUT||home
const ensure=dir=>fs.mkdirSync(path.join(root,dir),{recursive:true})
for(const dir of ['data','examples'])ensure(dir)
function val(v){
  if (v===null || v===undefined)return ''
  if (typeof v==='boolean')return +v
  if (typeof v==='number'){
    if(!Number.isFinite(v))throw Error('nonfinite cell')
    return +v.toFixed(6)
  }
  if(/[,\n"]/.test(v))throw Error('invalid cell')
  return v
}
function write(filename,lines){
  const keys=Object.keys(lines[0])
  if(lines.some(r=>Object.keys(r).join(',')!==keys.join(',')))throw Error('bad header')
  const rows=[keys.join(','),...lines.map(row=>keys.map(key=>val(row[key])).join(','))]
  fs.writeFileSync(path.join(root,filename),rows.join('\n')+'\n')
}
function source(file){
  const [header,...rows]=fs.readFileSync(path.join(home,'data/source-'+file+'.csv'),'utf8').trim().split(/\r?\n/)
  return rows.map(line=>{
    const cells=line.split(',')
    return Object.fromEntries(header.split(',').map((k,i)=>[k,!cells[i]?null:isNaN(+cells[i])?cells[i]:+cells[i]]))
  })
}
const film=source('film').map(r=>{
  const remaining=index=>index===null?null:r.sets-index+1
  const m=r.longitudinal_mm*r.lateral_mm*r.per_ply_g_m2*r.plies/1e6
  return {id:r.id,set_mass_g:m,drop_left:remaining(r.first_drop_index),lift_left:remaining(r.lift_index),
    separation_positions:r.lift_index===null?null:r.lift_index-r.first_drop_index,
    first_drop_inside_10:r.first_drop_index===null?null:remaining(r.first_drop_index)<=10,
    lift_inside_10:r.lift_index===null?null:remaining(r.lift_index)<=10,
    lift_inside_20:r.lift_index===null?null:remaining(r.lift_index)<=20}
})
write('data/positions.csv',film)
const windows=[]
for(let start=1;start<=60;start++){
  const count=k=>film.filter(r=>r[k]!==null&&r[k]<=start).length
  windows.push({start,first_drops_captured:count('drop_left'),first_drops_reported:count('drop_left')+film.filter(r=>r.drop_left>start).length,
    lifts_captured:count('lift_left'),lifts_reported:film.filter(r=>r.lift_left!==null).length})
}
write('data/windows.csv',windows)
const packs=['box','pack']
const arms={A:[0,0],B:[100,0],C:[0,20],D:[100,20]}
const named=[]
for(const kind of packs)for(const angle of [0,15,30,45]){
  for(const [arm,[add,close]] of Object.entries(arms)){
    for(const v of M.scan({...M.preset(kind),angle,add,close})){
      named.push({kind,angle,arm,left:v.n,load_gf:v.load,mass_g:v.mass,boundary_g:v.need,margin_g:v.margin,
        limiting:v.limiting,support:v.base,gap_mm:v.gap,closed_mm:v.close,leader_mm:v.leader,feed:v.feed,both:v.joint})
    }
  }
}
write('data/reference.csv',named)
// A finite grid, not a fitted joint distribution. All changes keep pack ID fixed.
const levels={
  box:{shell:[24,38,58],gap20:[30,50,70],follow:[0]},
  pack:{shell:[5,9,14],gap20:[5,12,22],follow:[0.5,1]},
  shared:{pitch:[0.25,0.4],sheet:[0.8,0.94],friction:[0.3,0.5,0.8],force:[5,10,20,35,50,70],reach:[32,52,72,92]}}
const worlds={
  fixed:{},relax:{decay:0.50},stiffen:{decay:-0.25},redirect_up:{redirect:0.3},
  redirect_down:{redirect:-1},sticky:{friction:1.4},near_edge:{offset:25},far_edge:{offset:-25},
  weak_coupling:{},binding:{},grip10:{grip:10},grip30:{grip:30},short_reach:{reach:22}}
function* product(o) {
  const entries=Object.entries(o)
  function* rec(i,part){
    if(i===entries.length) {yield part;return}
    const [key,values]=entries[i]
    for(const v of values)yield* rec(i+1,{...part,[key]:v})
  }
  yield* rec(0,{})
}
function create(s){
  return {...s,cases:0,base_all:0,feed_all:0,both_all:0,base_positions:0,ready_positions:0,
    no_tip:0,short_tip:0,joint_positions:0,gained:0,lost:0,same:0}
}
function addEntry(r,d,before){
  r.cases++
  r.base_all+=+(d.support===10); r.feed_all+=+(d.ready===9); r.both_all+=+(d.both===10)
  r.base_positions+=d.support;r.ready_positions+=d.ready;r.joint_positions+=d.both
  r.no_tip+=d.none;r.short_tip+=9-d.none-d.ready
  r[d.both>before?'gained':d.both<before?'lost':'same']++
}
function evaluate(p){
  const calc=M.law(p)
  let support=0,ready=0,both=0,none=0
  for(let n=10;n>=1;n--){
    const r=calc(n)
    support+=+r.base
    ready+=+(r.feed==='ready')
    both+=+r.joint
    none+=+(r.feed==='none')
  }
  return {support,ready,both,none}
}
const cases=[],grid=[],stress=[],frontier=[]
for (const kind of packs) {
  const base=M.preset(kind)
  const all=[...product({...levels[kind],...levels.shared})].map((params,i)=>({id:i+1,...base,...params}))
  for(const p of all)cases.push({kind,id:p.id,shell_g:p.shell,sheet_g:p.sheet,pitch_mm:p.pitch,follow:p.follow,gap20_mm:p.gap20,
      mu:p.friction,load_gf:p.force,reach_mm:p.reach})
  for (const [world,override] of Object.entries(worlds)){
    const angles=world==='fixed'?[0,15,30,45]:[0,30]
    for(const angle of angles)for (const [arm,[add,close]] of Object.entries(arms)){
      const row=create({kind,world,angle,arm})
      for(const p of all){
        const q={...p,...override}
        const treated={...q,angle,add,close}
        if (world==='weak_coupling') treated.add=add/4
        if (world==='binding' && close){
          treated.force+=20
          treated.reach-=10
        }
        const d=evaluate(treated)
        addEntry(row,d,evaluate({...q,angle:30}).both)
      }
      ;(world==='fixed'?grid:stress).push(row)
    }
  }
  // Inequality inversion. Sweep a range of ballast and available approach travel.
  for(const angle of [0,30])for(const add of [0,20,40,60,80,100,140])for(const close of [0,10,20,30,40,60]){
    const row={kind,angle,add_g:add,approach_mm:close,cases:all.length,base_all:0,feed_all:0,both_all:0}
    for(const p of all){
      const d=evaluate({...p,angle,add,close})
      row.base_all+=+(d.support===10)
      row.feed_all+=+(d.ready===9)
      row.both_all+=+(d.both===10)
    }
    frontier.push(row)
  }
}
write('data/cases.csv',cases)
write('data/grid.csv',grid)
write('data/stress.csv',stress)
write('data/coverage.csv',frontier)
const direction=[]
for (const mu of [0.3,0.5,0.8,1.4])for(const angle of [0,15,30,45,60]){
  const x=M.law({...M.preset('box'),friction:mu,angle})(10)
  direction.push({angle,mu,load_gf:x.load,limiting:x.limiting,boundary_g:x.need,
    max_ratio_to_match_vertical:x.load/x.need})
}
write('data/angles.csv',direction)
// Matched examples for the four explanatory films. Each snapshot starts afresh.
const scenes=require('../src/scenes')
const strips=[]
for(const scene of scenes){
  for(const [side,overrides] of Object.entries(scene.arms)){
    const p={...M.preset(scene.kind),...overrides}
    for(const x of M.scan(p).slice(10))strips.push({name:scene.name,side,left:x.n,angle:p.angle,
      force_gf:p.force,boundary_g:x.need,margin_g:x.margin,leader_mm:x.leader,feed:x.feed,limiting:x.limiting,base:x.base})
  }
}
write('data/films.csv',strips)
const schedules=['ABDC','BCAD','CDBA','DACB']
write('examples/plan.csv',packs.flatMap(kind=>schedules.flatMap((s,b)=>Array.from(s,(arm,j)=>({
  kind,block:b+1,order:j+1,arm,planned_left:10,planned_mass_g:arms[arm][0],max_approach_mm:arms[arm][1]})))))
console.log(cases.length+' matched settings | '+named.length+' named rows | '+(grid.length+stress.length)+' comparisons')
