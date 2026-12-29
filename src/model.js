'use strict'
// The same pure functions run inside the lab, the CLI and the numerical grid.
const Tissue = (() => {
  const rad = Math.PI / 180
  const EPS = 1e-9
  const defaults = {
    box: {kind:'box', shell:38, gap20:50, follow:0},
    pack:{kind:'pack', shell:9, gap20:12, follow:0.75}
  }
  function preset(kind) {
    if (!Object.hasOwn(defaults,kind)) throw new RangeError('kind')
    return { ...defaults[kind], sheet:0.85, pitch:0.30, half:50, friction:0.50,
      force:50, offset:0, angle:0, decay:0, redirect:0, reach:60, grip:20, add:0, close:0 }
  }
  const ranges = {
    shell:[0.5,2000], sheet:[0.01,10], pitch:[0.01,5], gap20:[3,250], follow:[0,1],
    half:[1,250], friction:[0.01,3], force:[0,1000], offset:[-250,250], angle:[0,85],
    decay:[-1,1], redirect:[-1,1], reach:[0,250], grip:[1,120], add:[0,2000], close:[0,250]
  }
  function validate(p) {
    if (!p || !Object.hasOwn(defaults,p.kind)) throw new RangeError('kind')
    for (const [k,[a,b]] of Object.entries(ranges)) {
      if (!Number.isFinite(p[k]) || p[k]<a || p[k]>b) throw new RangeError(k)
    }
    if (p.kind==='box' && p.follow!==0) throw new RangeError('follow')
    if (Math.abs(p.offset)>p.half) throw new RangeError('offset')
  }
  function law(p) {
    validate(p)
    const a=p.angle*rad, sy=Math.cos(a), sx=Math.sin(a)
    const close=Math.min(p.close,p.gap20-3)
    const peak=p.force*Math.exp(p.redirect*a)
    const slip=sy+sx/p.friction
    return n => {
      if (!Number.isInteger(n)||n<1||n>20) throw new RangeError('remaining')
      const gap=p.gap20-close+(20-n)*p.pitch*(1-p.follow)
      const height=gap+n*p.pitch+(p.kind==='box' ? close : 0)
      const load=peak*(1-p.decay*(20-n)/19)
      // A pull towards +x creates the signed moment e V - h X. Either edge can unload.
      const tip=sy+Math.abs(height*sx-p.offset*sy)/p.half
      const limiting=p.angle===0 && p.offset===0 ? 'lift' :
        Math.abs(slip-tip)<EPS ? 'tie' : slip>tip ? 'slide' : 'edge'
      const need=load*Math.max(slip,tip)
      const mass=p.shell+n*p.sheet+p.add
      const margin=mass-need
      const base=margin>EPS
      // What would emerge IF a single transfer took place at a stationary outlet?
      const raw=n===1 ? null : p.reach-gap
      const leader=n===1 ? null : Math.max(0,raw)
      const feed=n===1?'last':leader<EPS?'none':leader+EPS<p.grip?'short':'ready'
      const handoff=n===1?null:feed==='ready'
      return {n,load,close,gap,height,mass,need,margin,base,limiting,leader,feed,handoff,
        joint:base && handoff!==false,addNeed:Math.max(0,need-mass),closeNeed:n===1?null:Math.max(0,gap+p.grip-p.reach)}
    }
  }
  function scan(p) {
    const calc=law(p)
    return Array.from({length:20},(_,i)=>calc(20-i))
  }
  function summarize(rows, top=10) {
    const tail=rows.filter(r=>r.n<=top)
    const next=tail.filter(r=>r.n>1)
    return {positions:tail.length,opportunities:next.length,
      support:tail.filter(r=>r.base).length,ready:next.filter(r=>r.handoff).length,
      both:tail.filter(r=>r.joint).length,critical:Math.max(...tail.map(r=>r.need-r.mass)),
      shorten:Math.max(0,...next.map(r=>r.closeNeed))}
  }
  // Compare endpoint rates only if their denominator is exactly the same.
  function bounds(total,failures) {
    if (!Number.isInteger(total)||total<1||!Array.isArray(failures)||!failures.length||
        failures.some(x=>!Number.isInteger(x)||x<0||x>total))throw new RangeError('counts')
    return [Math.max(0,total-failures.reduce((a,b)=>a+b)),total-Math.max(...failures)]
  }
  return {preset,ranges,law,scan,summarize,bounds}
})()
if (typeof module!=='undefined') module.exports=Tissue
