'use strict'
// A sectional diagram. Only the vertical gap, tip and target share a length scale.
// The moving leaf marks an assumed transfer, never a measured trajectory.
const Plate=(()=>{
  const ink='#123344',paper='#fcfbf6',muted='#496672',green='#08705d',ochre='#974600'
  const px=x=>Number(x.toFixed(2))
  function figure(p,v,side,zh=false,t=1,id='plate',compact=false){
    const L=(a,b)=>zh?b:a
    const a=side?green:ochre,pale=side?'#d6ede6':'#f8e5cb'
    const k=1.54, pod=p.kind==='pack', table=302, x=220
    const stackH=6+v.n*1.58
    const floor=table-9-(pod?0:v.close*k)
    const top=floor-stackH
    const lip=top-v.gap*k
    const g0=lip+7,g1=top-4
    const goal=lip-p.grip*k,th=Math.PI*p.angle/180
    const scale=px(Math.min(1,265/(table-lip+Math.max(p.grip,v.leader||0)*k)))
    let out=''
    function path(d,fill='none',stroke=ink,width=2.1,more=''){
      out+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" '+more+'/>'
    }
    function line(x,y,X,Y,col=ink,w=2,extra=''){
      path('M'+x+' '+y+'L'+X+' '+Y,'none',col,w,extra)
    }
    function label(x,y,s,sz=16,col=ink,anchor='middle',wt=600){
      out+='<text x="'+x+'" y="'+y+'" font-size="'+sz+'" font-weight="'+wt+'" text-anchor="'+anchor+'" fill="'+col+'">'+s+'</text>'
    }
    function group(s){out+='<g '+s+'>'}
    function end(){out+='</g>'}
    const hatch=id+'H'
    out+='<defs><pattern id="'+hatch+'" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="'+a+'" stroke-width="1"/></pattern></defs>'
    group('transform="translate(220 302) scale('+scale+') translate(-220 -302)"')
    // Rigid shell or a flexible film that settles around a stack.
    if(!pod){
      path('M192 '+lip+'H66V301H374V'+lip+'H248','white')
      path('M190 '+lip+'H66V301H374V'+lip+'H250V'+(lip+8)+'H365V293H75V'+(lip+8)+'H190Z',pale,ink,2.1)
      if(v.close>0){
        path('M78 292V'+floor+'H362V292Z',pale,a,1.6)
        path('M78 292V'+floor+'H362V292Z','url(#'+hatch+')','none')
        line(82,floor,358,floor,a,4)
      }
    }else{
      const m=(lip+table)/2
      path('M196 '+lip+'Q103 '+(lip-5)+' 78 '+(lip+5)+'Q60 '+(lip+9)+' 47 '+m+'L23 '+(m+6)+'L47 '+(m+9)+'Q57 297 91 301H349Q383 297 393 '+(m+9)+'L417 '+(m+6)+'L393 '+m+'Q380 '+(lip+9)+' 362 '+(lip+5)+'Q337 '+(lip-5)+' 244 '+lip,'#fff',ink,2.6)
      for(const j of [0,1]){
        group(j?'transform="translate(440 0) scale(-1 1)"':'')
        path('M47 '+m+'L70 '+(m+3)+'L58 '+(m+7)+'L86 '+(m+9),'none',muted,1.6)
        path('M75 '+(lip+6)+'Q95 '+(lip+8)+' 129 '+(lip+5),'none',a,2)
        end()
      }
      if(v.close>0){
        const old=lip-v.close*k
        path('M63 '+(old+5)+'Q80 '+old+' 110 '+old+'H337Q359 '+old+' 377 '+(old+5),'none',muted,1.6,'stroke-dasharray="5 5"')
      }
    }
    if(v.n>1){
      // Tip feeding through a slot, deliberately no angle change below the mouth.
      const topEdge=lip-(v.leader||0)*k*Math.min(t*1.6,1)
      const ytop=topEdge<lip?topEdge:lip
      const ystart=lip+Math.max(0,(v.gap-p.reach)*k)
      path('M168 '+(top+3)+'Q208 '+(top+3)+' 208 '+(top-2)+'L211 '+ystart+'H229L232 '+(top-2)+'Q236 '+(top+3)+' 274 '+(top+3),pale,a,2)
      if(g1-g0>16){
        path('M182 '+(top+1)+'Q216 '+(top-2)+' 216 '+(top-10)+'L216 '+(ystart+4),'none',a,1.15)
      }
      if(ytop<lip){
        const h=lip-ytop,r=Math.min(h*0.38,15)
        path('M210 '+lip+'C206 '+(lip-h*0.35)+' 196 '+(ytop+r)+' 177 '+(ytop+0.2*r)+'Q198 '+(ytop-r*0.5)+' 221 '+ytop+'Q247 '+(ytop+r*0.5)+' 267 '+ytop+'C245 '+(ytop+r)+' 235 '+(lip-h*0.25)+' 230 '+lip,pale,a,2.4)
        if(h>12){
          path('M217 '+(lip-3)+'Q215 '+(ytop+r)+' 201 '+(ytop+3)+'M225 '+(lip-3)+'Q233 '+(ytop+r)+' 245 '+(ytop+4),'none',a,1.35)
        }
      }
      // Grippable length, shown on an open ruler to the right.
      line(232,goal,374,goal,muted,1.7,'stroke-dasharray="5 5"')
      line(374,goal,374,lip,muted,1.5)
      line(367,lip,381,lip,muted,1.5)
      if(t>=0.94||p.angle===0)label(373,goal-10,p.grip+' mm',compact?26:17,muted,'end')
      if(g1-g0>21){
        line(144,g0,144,g1,a,1.8)
        for(const y of [g0,g1])line(138,y,150,y,a,1.8)
        if(!compact)label(134,(g1+g0)/2+5,v.gap.toFixed(1),16,a,'end')
      }
    }
    // A magnified cross-section of remaining folds.
    path('M84 '+floor+'L84 '+top+'H356V'+floor+'Z','#fff',ink,1.7)
    for(let i=1;i<v.n;i+=2){
      const y=top+i*stackH/v.n
      line(86+(i%4===1?6:0),y,354-(i%4===1?0:6),y,'#97abae',1.1)
    }
    line(90,top,205,top,a,2.3)
    // Vertical or angled direction cue and a schematic of the leading sheet.
    const length=79
    const tx=Math.sin(th),ty=-Math.cos(th)
    const ori=lip-(pod?88:54)
    const ax=90,ay=Math.max(94,Math.min(ori,lip-43))
    group('transform="translate('+ax+' '+ay+') rotate('+p.angle+')"')
    line(0,0,0,-length+19,ink,2.9)
    path('M0 -70L-7 -54H7Z',ink,ink,1)
    end()
    label(ax,ay+29,p.angle+'°',compact?30:21,ink)
    if(t<0.94){
      const enter=Math.min(1,t*1.45)
      const flight=Math.max(0,(t-0.6)/0.34)
      const ext=36+68*enter
      group('opacity="'+px(Math.min(1,(.94-t)/.2))+'" transform="translate('+px(220+tx*flight*104)+' '+px(lip+ty*flight*104)+') rotate('+p.angle+')"')
      path('M-7 0Q-15 '+(-ext*.65)+' -52 '+(-ext+5)+'Q-24 '+(-ext-5)+' -6 '+(-ext)+'T48 '+(-ext+2)+'Q17 '+(-ext*.7)+' 7 0Z','white',ink,2.3)
      path('M-2 -4Q-9 '+(-ext*.69)+' -22 '+(-ext+3)+'M3 -4Q10 '+(-ext*.8)+' 19 '+(-ext+6),'none','#a9bbbd',1.7)
      end()
    }else if(v.n===1){
      label(260,lip-20,L('Last sheet','最后一张'),compact?27:21,ink)
    }
    for(const j of [0,1]){
      group(j?'transform="translate(440 0) scale(-1 1)"':'')
      path('M183 '+lip+'Q197 '+lip+' 207 '+(lip-3),'none',ink,3)
      end()
    }
    end()
    line(16,table,424,table,ink,2.6)
    for(let i=26;i<420;i+=12)line(i,table+3,i-6,table+9,'#91a6aa',1)
    if(p.add>0){
      path('M88 297H129V311H88Z M311 297H352V311H311Z',ink,ink,1)
    }
    label(220,341,v.mass.toFixed(2)+' g'+(compact?'':L(' total',' 总质量')),compact?30:21,ink)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 352" width="440" height="352" aria-hidden="true" font-family="Arial, Helvetica, sans-serif" stroke-linecap="round" stroke-linejoin="round">'+out+'</svg>'
  }
  return {figure}
})()
if(typeof module!=='undefined')module.exports=Plate
