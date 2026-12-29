'use strict'
// A pair of these rails gives a flat removable shelf two stable heights.
// Rotate one print into place on each end wall. Units are millimetres.
const path=require('node:path'),fs=require('node:fs')
const dir=path.join(process.env.STUDY_OUT||path.resolve(__dirname,'..'),'models')
function extrude(rise,length=76){
  if(!Number.isInteger(rise)||rise<6||rise>45||length<30||length>160||!Number.isFinite(length))throw RangeError('dimensions')
  const p=[[0,0],[14,0],[14,2],[2,2],[2,rise],[14,rise],[14,rise+2],[0,rise+2]]
  const top=[[0,1,3],[1,2,3],[0,3,7],[3,4,7],[4,5,6],[4,6,7]]
  const triangles=[]
  for(const [a,b,c] of top)triangles.push([a,c,b],[a+8,b+8,c+8])
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    triangles.push([i,j,j+8],[i,j+8,i+8])
  }
  const v=[...p.map(x=>x.concat(0)),...p.map(x=>x.concat(length))]
  const buf=Buffer.alloc(84+triangles.length*50)
  buf.write('The Last Ten | test rail | rise '+rise+' mm | print two | v1.0.0')
  buf.writeUInt32LE(triangles.length,80)
  triangles.forEach(([i,j,k],index)=>{
    const a=v[i],b=v[j],c=v[k]
    const u=b.map((x,l)=>x-a[l]),w=c.map((x,l)=>x-a[l])
    const normal=u.map((_,l)=>u[(l+1)%3]*w[(l+2)%3]-u[(l+2)%3]*w[(l+1)%3])
    const length=Math.hypot(...normal)
    if(!length)throw Error('degenerate')
    normal.map(x=>x/length).concat(a,b,c).forEach((n,l)=>buf.writeFloatLE(n===0?0:n,84+index*50+4*l))
  })
  return buf
}
if(require.main===module){
  fs.mkdirSync(dir,{recursive:true})
  for(const rise of [10,20,30])fs.writeFileSync(path.join(dir,'rail-'+rise+'.stl'),extrude(rise))
}
module.exports={extrude}
