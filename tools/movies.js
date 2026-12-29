'use strict'
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const scenes=require('../src/scenes'),M=require('../src/model'),P=require('../site/plate')
const ink='#123344',rule='#aec6c2',muted='#405f68',green='#08705d',ochre='#974600'
const W=960,H=770,root=path.resolve(__dirname,'..')
const meta={
  'pack-pull':['Soft pack','Pull at 30°','Straight up','Both bases carry 100 g extra'],
  'box-gap':['Rigid box','Deep box','Raise 20 mm','Both bases carry 100 g extra'],
  'box-pull':['Rigid box','Pull at 30°','Straight up','Both bases carry 10 g extra'],
  'pack-base':['Soft pack','Loose pack','Attach 20 g','Both pulls vertical']
}
const times=[{n:10,t:1,hold:1800}]
for(let n=10;n>0;n--){
  for(let k=0;k<=10;k++)times.push({n,t:k/11,hold:60})
  times.push({n,t:1,hold:n===1?2300:n===2?1400:680})
}
const label=(x,y,msg,size,color=ink,bold=600,anchor='middle')=>
  '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+bold+'" text-anchor="'+anchor+'">'+msg+'</text>'
function frame(scene,{n,t}){
  const [title,left,right,footer]=meta[scene.name]
  const view=Object.values(scene.arms).map(change=>({...M.preset(scene.kind),...change}))
  let out='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="770" viewBox="0 0 960 770" font-family="Arial,Helvetica,sans-serif"><rect width="960" height="770" fill="#fcfbf6"/>'
  out+='<rect x="24" y="18" width="200" height="72" rx="3" fill="'+ink+'"/>'
  const count=String(n).padStart(2,'0')
  out+=label(60,71,count[0],52,'white',700)+label(95,71,count[1],52,'white',700)+label(162,69,'left',38,'white',600)
  out+=label(256,70,title+'   /   '+view[0].force+' gf',45,ink,600,'start')
  out+='<path d="M24 109H936M480 126V680M24 531H936M24 689H936" stroke="'+rule+'" stroke-width="2"/>'
  for(let i=0;i<10;i++)out+='<rect x="'+(24+i*91.5)+'" y="105" width="87" height="8" fill="'+(i<n?ink:'#d7e2e0')+'"/>'
  for (const [i,p] of view.entries()){
    const x=244+472*i,a=i?green:ochre, v=M.law(p)(n)
    out+=label(x,164,i?right:left,37,a)
    out+='<g transform="translate('+(x-220)+' 170)">'+P.figure(p,v,i,false,t,'scene'+i,true)+'</g>'
    const state=v.base?'Stable':{edge:'Edge up',lift:'Lift risk',slide:'Slide risk',tie:'Slide / tilt'}[v.limiting]
    out+=label(x,585,state,41,v.base?green:ochre)
    const r=v.leader
    out+=label(x,644,r===null?'No next tip':('Tip   '+r.toFixed(1)+' mm'),36,r!==null&&r<p.grip?ochre:ink)
  }
  out+=label(480,741,'Model   /   '+footer,32,muted,600)
  return out+'</svg>'
}
async function run(){
  for(const scene of scenes){
    const page=W*H*4
    const px=Buffer.alloc(page*times.length)
    for(const [i,time] of times.entries()){
      const svg=Buffer.from(frame(scene,time))
      const data=await sharp(svg).ensureAlpha().raw().toBuffer()
      if(data.length!==page)throw Error('Incorrect dimensions')
      data.copy(px,page*i)
    }
    const xmp='<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'+
      '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">'+
      '<dc:source>Original analytical sections of The Last Ten. Source https://github.com/AlexYeh-Z/the-last-ten/blob/v1.0.0/tools/movies.js with src/scenes.js, src/model.js and site/plate.js, '+scene.name+'.</dc:source>'+
      '<dc:rights>MIT, The Last Ten contributors</dc:rights></rdf:Description></rdf:RDF></x:xmpmeta>'
    const movie=await sharp(px,{raw:{width:W,height:H*times.length,pageHeight:H,channels:4}})
      .removeAlpha().withXmp(xmp).webp({lossless:true,effort:3,loop:0,delay:times.map(x=>x.hold)}).toBuffer()
    const info=await sharp(movie,{animated:true}).metadata()
    if(info.pages!==times.length||info.delay.some((v,i)=>v!==times[i].hold)||info.pageHeight!==H||!info.xmp?.toString().includes('tools/movies.js'))throw Error('Animation mismatch')
    fs.writeFileSync(path.join(root,'media',scene.name+'.webp'),movie)
    console.log(scene.name,info.pages,'frames',movie.length,'bytes')
  }
}
module.exports={frame,times}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
