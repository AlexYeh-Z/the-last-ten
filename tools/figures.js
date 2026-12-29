'use strict'
const path=require('node:path'),fs=require('node:fs'),model=require('../src/model')
const source=path.resolve(__dirname,'..')
const root=process.env.STUDY_OUT||source
fs.mkdirSync(path.join(root,'figures'),{recursive:true})
const read=name=>{
  const [h,...r]=fs.readFileSync(path.join(name.startsWith('source-')?source:root,'data/'+name+'.csv'),'utf8').trim().split(/\r?\n/)
  return r.map(l=>Object.fromEntries(l.split(',').map((s,i)=>[h.split(',')[i],s===''?null:isNaN(+s)?s:+s])))
}
const ink='#123344',teal='#08705d',brown='#974600',soft='#d6ede6',warm='#f8e5cb',rule='#aabdbc',dim='#425e69',paper='#fcfbf6'
let s=''
function rect(x,y,w,h,fill){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'}
function line(x,y,X,Y,col=rule,w=1.5,dash=''){s+='<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>'}
function draw(d,fill='none',stroke=ink,w=2.4){s+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
function txt(x,y,t,size=23,c=ink,weight=500,anchor='middle'){
  s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+c+'" font-weight="'+weight+'">'+t+'</text>'
}
function figure(name,h,title,caption,paint){
  s='<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="'+h+'" viewBox="0 0 1100 '+h+'" role="img" aria-labelledby="title" font-family="Arial,Helvetica,sans-serif" stroke-linejoin="round" stroke-linecap="round"><title id="title">'+title+'</title>'
  rect(0,0,1100,h,paper);txt(36,48,title,32,ink,700,'start');line(36,70,1064,70,ink,2)
  paint()
  line(36,h-58,1064,h-58)
  txt(36,h-22,caption,20,dim,500,'start')
  fs.writeFileSync(path.join(root,'figures',name+'.svg'),s+'</svg>\n')
}
function group(x,y){s+='<g transform="translate('+x+' '+y+')">'}
function end(){s+='</g>'}
figure('failures',380,'One pull can fail in several ways','Score every outcome. The final sheet has no handoff. A short tip and a hidden tip get separate entries.',()=>{
  const words=[['Lift','An edge leaves the table'],['Multiple feed','Two or more come out'],['Tear','The sheet splits'],['Missed tip','Hidden or under 20 mm']]
  for(let i=0;i<4;i++){
    group(153+i*265,0)
    line(-109,225,109,225,ink,2.6)
    const dy=i===0?-21:0
    group(0,dy)
    draw('M-19 170H-87V221H87V170H19','#fff')
    draw('M-19 170H-87V221H87V170H19V176H80V215H-80V176H-19Z',soft)
    for(let j=0;j<4;j++)line(-70,198+4*j,70,198+4*j,dim,1.2)
    if(i===0||i===1){
      draw('M-9 170Q-13 132 -45 122Q-13 105 21 117Q8 141 7 170Z',warm,brown)
      draw('M-2 169Q-2 132 -20 119','none',brown,1.3)
    }
    if(i===0){
      for(const x of [-104,104]){
        line(x,218,x,169,brown,3);draw('M'+x+' 164l-6 11h12Z',brown,brown)
      }
    }else if(i===1){
      draw('M2 170Q4 129 18 103Q40 105 57 120Q20 133 16 170Z',soft,teal)
      draw('M10 165Q17 125 31 114','none',teal,1.3)
    }else if(i===2){
      draw('M-15 171L-22 147L-12 152L-5 142L6 151L21 141L13 171Z',warm,brown)
      draw('M-21 130L-48 94L45 97L19 123L6 132L-4 123L-12 134Z',warm,brown)
      line(28,143,43,148,brown,3);line(-29,139,-43,146,brown,3)
    }else{
      draw('M-7 194Q-23 167 -42 165Q-16 159 16 162L12 194',warm,brown)
      line(-50,126,62,126,teal,2,'5 5')
      line(55,126,55,169,teal,2);txt(16,117,'20 mm',19,teal,600)
    }
    end()
    txt(0,264,words[i][0],26,ink,700)
    txt(0,296,words[i][1],19,dim);end()
  }
})
const film=read('positions')
figure('window',556,'A last-ten watch misses three of four reported lifts','US 11,464,370 B2, Table 1. Each line is a design. The sheet being pulled counts toward the number left.',()=>{
  const x=n=>185+(60-n)*14.3
  rect(x(20),135,143,332,'#e7f0eb');rect(x(10),135,143,332,'#c8e6de')
  txt(35,113,'Sheets left',21,dim,600,'start')
  for(const n of [60,50,40,30,20,10,1]){
    line(x(n),127,x(n),467);txt(x(n),113,n,22,ink,600)
  }
  film.forEach((r,i)=>{
    const y=158+36*i+(i>3?18:0)
    txt(37,y+6,r.id,22,ink,600,'start');line(100,y,1045,y)
    if(r.drop_left){
      const xx=x(r.drop_left)
      s+='<circle cx="'+xx+'" cy="'+y+'" r="8" fill="'+brown+'"/>'
      txt(xx-15,y-6,r.drop_left,21,brown,700,'end')
    }
    if(r.lift_left){
      const xx=x(r.lift_left)
      draw('M'+xx+' '+(y-10)+'l9 15h-18Z',ink)
      txt(xx+14,y-6,r.lift_left,21,ink,700,'start')
    }
  })
  s+='<circle cx="49" cy="481" r="7" fill="'+brown+'"/>'
  txt(68,488,'First fallback',20,brown,600,'start')
  draw('M265 472l9 15h-18Z',ink)
  txt(287,488,'Lift position',20,ink,600,'start')
  txt(813,488,'20 to 11',19,teal,600)
  txt(975,488,'Last 10',19,teal,600)
})
const cartons=read('source-cartons')
figure('cartons',521,'A bare opening left more tips out of reach','US 5,316,177. Seven window designs, 60 cartons. A short tip protruded less than 20 mm.',()=>{
  const names=['Film slit','Bare oval','Paper 1','Paper 2','Paper 3','Paper 4','Paper 5']
  txt(38,113,'Opening',21,dim,600,'start')
  txt(220,113,'Boxes',21,dim,600)
  txt(450,113,'Mean misses per 200-sheet box',21,dim,600)
  txt(805,113,'Hidden',21,brown,600);txt(914,113,'Short',21,teal,600);txt(1018,113,'Total',21,ink,700)
  cartons.forEach((r,i)=>{
    const y=154+i*46
    txt(38,y,names[i],22,ink,600,'start');txt(217,y,r.boxes)
    line(279,y-8,720,y-8,'#deebe8',1.5)
    rect(279,y-22,r.none_per_box*35,24,brown)
    rect(279+r.none_per_box*35,y-22,r.short_per_box*35,24,teal)
    txt(805,y,r.none_per_box.toFixed(1),23,brown)
    txt(914,y,r.short_per_box.toFixed(1),23,teal)
    txt(1018,y,r.total_per_box.toFixed(1),23,ink,700)
  })
})
figure('angle',512,'Pulling sideways spends some of the friction budget','Calculated at 50 gf, centred pull, h/b = 1.12. The edge line is the tipping boundary.',()=>{
  const x=a=>120+a*14.6,y=m=>413-m*1.61
  for(const m of [0,50,100,150]){
    line(109,y(m),1010,y(m));txt(89,y(m)+6,m,20,dim,500,'end')
  }
  for(const a of [0,15,30,45,60]){
    txt(x(a),444,a+'°',20,ink,600)
    line(x(a),413,x(a),416,ink,2)
  }
  txt(36,103,'g',21,dim,600,'start')
  for (const [mu,c,label] of [[.3,brown,'Friction 0.3'],[.5,teal,'Friction 0.5'],[1.4,ink,'Edge limit']]){
    const linePath=Array.from({length:61},(_,i)=>{
      const p={...model.preset('box'),angle:i,friction:mu}
      return (i?'L':'M')+x(i).toFixed(1)+' '+y(model.law(p)(10).need).toFixed(1)
    }).join('')
    draw(linePath,'none',c,4)
    const anchor=425+(mu===.3?0:mu===.5?214:427)
    line(anchor,94,anchor+30,94,c,4)
    txt(anchor+41,101,label,20,c,600,'start')
  }
  const v=model.law({...model.preset('box'),angle:30})(10)
  s+='<circle cx="'+x(30)+'" cy="'+y(v.need)+'" fill="'+teal+'" r="7"/>'
  txt(x(30),y(v.need)-19,'93.3 g',23,teal,700)
  txt(123,128,'Mass boundary',22,ink,600,'start')
  txt(1011,395,'Angle from vertical',20,dim,500,'end')
})
const table=read('coverage')
figure('coverage',560,'Which change buys more room?','Model coverage at 0°. Cells count settings passing both checks throughout the last ten, in percent.',()=>{
  for(const [index,kind] of ['box','pack'].entries()){
    group(35+index*535,0)
    txt(0,110,index?'Soft pack':'Rigid box',26,ink,700,'start')
    txt(486,110,index?'5,184 settings':'2,592 settings',20,dim,500,'end')
    txt(0,153,'Mass',20,dim,600,'start')
    txt(295,153,'Maximum gap reduction (mm)',20,dim,600)
    for(const [i,v] of [0,10,20,30,40,60].entries())txt(114+i*67,188,v,20,ink,600)
    for(const [i,m] of [0,20,40,60,80,100,140].entries()){
      const y=196+i*42
      txt(63,y+27,m+' g',19,ink,500,'end')
      for(const [j,v] of [0,10,20,30,40,60].entries()){
        const x=82+j*67,r=table.find(a=>a.kind===kind&&a.add_g===m&&a.angle===0&&a.approach_mm===v)
        const f=r.both_all/r.cases
        const rgb=[0,1,2].map(c=>Math.round([237,245,241][c]+f*([6,98,82][c]-[237,245,241][c])))
        rect(x,y,65,40,'rgb('+rgb.join(',')+')')
        txt(x+32.5,y+27,Math.round(f*100),20,f>.7?'#fff':ink,600)
      }
    }
    end()
  }
})
figure('brackets',465,'Change the gap without changing the mass','Sections through two end supports. Move the same shelf between ledges. Keep the entire slot clear.',()=>{
  for(let i=0;i<2;i++){
    group(36+i*542,0)
    const color=i?teal:brown,sy=i?269:344
    txt(240,103,i?'Shelf on the high ledge':'Shelf on the low ledge',25,color,700)
    draw('M210 161H15V368H465V161H270',paper)
    for(const side of [0,1]){
      if(side)s+='<g transform="translate(480 0) scale(-1 1)">'
      draw('M24 359V269H78V278H33V344H78V359Z',soft,ink,2.3)
      if(side)end()
    }
    rect(42,sy-9,396,9,color)
    for(let j=0;j<7;j++)line(88,sy-14-j*4,390,sy-14-j*4,dim,1.8)
    const y=sy-38
    draw('M140 '+y+'Q231 '+y+' 231 '+(y-14)+'V161H249V'+(y-14)+'Q249 '+y+' 330 '+y,i?soft:warm,color)
    const endY=161-(i?35:12)
    draw('M231 161Q219 '+endY+' 200 '+endY+'Q238 '+(endY-7)+' 276 '+endY+'Q255 '+endY+' 249 161',i?soft:warm,color)
    line(125,170,125,y-8,color,2.2)
    for(const yy of [170,y-8])line(116,yy,134,yy,color,2.2)
    txt(142,(170+y)/2+3,i?'Less gap':'Gap',18,color,600,'start')
    line(8,374,472,374,dim,2)
    end()
  }
})
