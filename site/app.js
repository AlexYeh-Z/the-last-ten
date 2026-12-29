'use strict'
;(()=>{
const el=id=>document.getElementById(id)
let zh=false, kind='box', config,active=false,frame,clock, rows=[],history=[],counter=0
const t=(a,b)=>zh?b:a
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const nf=n=>Number(n.toFixed(2))
const signed=n=>(n>1e-8?'+':'')+(Math.abs(n)<1e-8?0:nf(n))+' g'
const controls=[
  ['pulls','from','Original angle','原来角度',0,60,5,'°'],
  ['pulls','angle','New angle','对照角度',0,60,5,'°'],
  ['mods','add','Attached mass','固定配重',0,160,5,' g'],
  ['mods','close','Close gap by up to','最多缩短',0,60,1,' mm'],
  ['loadSettings','force','Effective load','等效抽力',1,150,1,' gf'],
  ['loadSettings','friction','Table friction','静摩擦系数',0.1,1.6,0.05,''],
  ['loadSettings','grip','Grip target','抓取门槛',5,50,1,' mm'],
  ['loadSettings','shell','Empty package','空盒质量',1,180,1,' g'],
  ['loadSettings','sheet','One tissue','单张质量',0.5,1.5,.05,' g'],
  ['loadSettings','half','Half base width','半底宽',25,100,5,' mm'],
  ['loadSettings','pitch','Stack loss per pull','单张叠厚',.1,.6,.05,' mm'],
  ['loadSettings','gap20','Gap at 20','余 20 张净距',3,75,1,' mm'],
  ['loadSettings','reach','Effective reach','传递长度',10,95,1,' mm'],
  ['loadSettings','follow','Film follows stack','薄膜随动比例',0,1,.05,''],
  ['windowRange','range','Start watching with','开始记录时剩',1,60,1,'']
]
let windowSize=20
function mount(){
  for(const [where,key,en,cn,min,max,step] of controls){
    const label=document.createElement('label')
    label.className='control'
    label.innerHTML='<div><span><span class="en">'+en+'</span><span class="cn">'+cn+'</span></span><output id="out-'+key+'"></output></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" id="ctl-'+key+'">'
    el(where).append(label)
    const input=el('ctl-'+key)
    input.addEventListener('input',()=>{
      if(key==='range'){windowSize=+input.value;events();return}
      stop();config[key]=+input.value;sync();render()
    })
  }
}
function sync(){
  for(const [,key,en,cn,,,,unit] of controls){
    const input=el('ctl-'+key),range=key==='range'
    input.parentElement.hidden=key==='follow'&&kind==='box'
    input.value=range?windowSize:config[key]
    input.setAttribute('aria-label',t(en,cn))
    el('out-'+key).textContent=input.value+(range?t(' sheets',' 张'):unit)
  }
  for (const b of document.querySelectorAll('[data-kind]')) b.setAttribute('aria-pressed',b.dataset.kind===kind)
  el('step').setAttribute('aria-label',t('Pull position','抽取位置'))
  el('lab').setAttribute('aria-label',t('Comparison','两组对照'))
}
function reset(){
  stop()
  config={...Tissue.preset(kind),from:0,add:100,close:20}
  el('step').value=10
  sync();render()
}
function comparison(){
  return [{...config,angle:config.from,add:0,close:0},config]
}
function title(){
  const a=config.angle!==config.from,b=config.add>0,c=config.close>0
  if(!a&&!b&&!c)return t('Same setup','相同条件')
  if(a&&!b&&!c)return t('New angle','改变角度')
  if(a)return t('Combined change','组合调整')
  if(b&&c)return t('Mass + smaller gap','加重并缩距')
  return b?t('Added mass','仅加重'):t('Smaller gap','仅缩小间隙')
}
function support(v){
  return v.base?t('Stable','稳定'):{
    lift:t('Lift','带起'),slide:t('Slide','滑移'),edge:t('Edge up','翘边'),tie:t('Slide / tilt','滑移或翘边')
  }[v.limiting]
}
function tip(v){
  return v.n===1?t('No next tip','无下一张'):nf(v.leader)+' mm'
}
function drawing(pair,read,phase=1){
  el('drawing').innerHTML=pair.map((p,i)=>Plate.figure(p,read[i],i,zh,phase,'draw'+i,el('drawing').clientWidth<660)).join('')
}
function render(){
  const n=20-Number(el('step').value),pair=comparison()
  const lists=pair.map(Tissue.scan),views=lists.map(a=>a[20-n]),s=lists.map(x=>Tissue.summarize(x))
  const [a,b]=views
  el('position').textContent=zh?'余 '+n+' 张':n+' left'
  el('step').setAttribute('aria-valuetext',el('position').textContent)
  el('treatment').textContent=title()
  el('forceLabel').textContent=config.force+' gf'
  drawing(pair,views)
  const rows=[
    [t('Base','底部'),support],[t('Margin','余量'),v=>signed(v.margin)],
    [t('Next tip','露纸'),tip],[t('Gap','净距'),v=>nf(v.gap)+' mm']
  ]
  el('readings').innerHTML=rows.map(([label,format])=>'<div><b class="before">'+format(a)+'</b><small>'+label+'</small><b class="after">'+format(b)+'</b></div>').join('')
  el('drawing').setAttribute('aria-label',t('Model comparison. ','计算对照。')+views.map(v=>support(v)+' / '+tip(v)).join(' → '))
  const suffix=t(' mm target. Tip lengths assume one clean handoff.',' 毫米门槛。露纸长度假定交接顺利。')
  el('reading').textContent=n===1?t('There is no next sheet. Only the support check applies.','已是最后一张，只看支撑条件。'):
    config.grip+suffix+' '+t('Negative margin means the pack can move.','余量为负时包装可能移动。')
  el('actual').textContent=zh?'实际缩短 '+nf(b.close)+' 毫米。余 20 张时留至少 3 毫米间隙。':'Actual change '+nf(b.close)+' mm. Keep at least 3 mm clear with 20 sheets left.'
  el('verdict').textContent=zh?'十个位置通过两项检查的个数从 '+s[0].both+' 变成 '+s[1].both+'。实色为通过，斜纹为未通过。':
    'Both checks pass at '+s[0].both+' of 10 positions before the change and '+s[1].both+' of 10 after. Solid marks pass. Stripes show a miss.'
  el('boundary').textContent=nf(a.need)===nf(b.need)?
    (t('The mass boundary stays at ','临界总质量保持在 ')+nf(a.need)+' g'+(config.add>0?t('. Attaching ', '。固定配重 ')+config.add+' g'+t(' increases the mass available to resist the pull.', ' 增加的是抵抗抽力的实际质量。'):t('. Keep the total mass above it.', '。总质量高于临界值才通过。'))):
    t('At this position, the mass boundary moves from ','在这个位置，临界总质量从 ')+nf(a.need)+' g '+t('to ','变为 ')+nf(b.need)+' g'+t('. Keep total mass above it to clear this model.','。总质量高于临界值才通过。')
  el('capture').textContent=n===1?t('This pull uses up the stack.','最后一张用尽纸叠。'):
    config.reach<config.grip?t('Even zero gap leaves too little to grip.','即使零间隙也不够抓。'):
    t('The gap can be at most ','此时若要够抓，净距需不超过 ')+(config.reach-config.grip)+' mm'+t(' for this target.','。')
  const tl=el('timeline')
  if(!tl.rows.length){
    const head=tl.createTHead().insertRow()
    head.innerHTML='<th></th>'+Array.from({length:10},(_,i)=>'<th><button data-at="'+(10-i)+'">'+(10-i)+'</button></th>').join('')
    const body=tl.createTBody()
    for(let i=0;i<4;i++)body.insertRow().innerHTML='<th></th>'+'<td></td>'.repeat(10)
  }
  tl.rows[0].cells[0].textContent=t('Sheets left','剩余张数')
  const labels=[t('Original base','原底部'),t('Original tip','原纸头'),t('New base','新底部'),t('New tip','新纸头')]
  labels.forEach((label,i)=>{
    const row=tl.rows[i+1]
    row.cells[0].textContent=label
    lists[i<2?0:1].slice(10).forEach((v,j)=>{
      const td=row.cells[j+1],ok=i%2?v.handoff:v.base
      const msg=ok===null?t('Last','最后'):ok?t('Pass','通过'):t('Miss','未通过')
      td.className=v.n===n?'chosen':''
      td.innerHTML=ok===null?'—':'<i class="'+(ok?'good':'bad')+'"></i>'
      td.setAttribute('aria-label',msg)
      td.title=msg+' · '+(i%2?tip(v):signed(v.margin))
      if(i===0)tl.rows[0].cells[j+1].firstChild.setAttribute('aria-pressed',v.n===n)
    })
  })
}
function playLabel(){
  const icon=active?'<path d="M2 1H6V15H2ZM10 1H14V15H10Z"/>':'<path d="M2 0L15 8L2 16Z"/>'
  el('play').innerHTML='<svg width="14" height="16" aria-hidden="true" fill="currentColor" viewBox="0 0 16 16">'+icon+'</svg>'+ (active?t('Pause','暂停'):t('Play','播放'))
}
function stop(){
  active=false;cancelAnimationFrame(frame);playLabel()
}
function play(){
  if(active){stop();render();return}
  if(+el('step').value===19)el('step').value=10
  active=true;playLabel();render()
  clock=performance.now()
  function loop(now){
    if(!active)return
    const progress=(now-clock)/1150
    if(progress>=1){
      if(+el('step').value===19){stop();render();return}
      el('step').value=+el('step').value+1
      clock=now;render()
    }else if(!motion.matches){
      const n=20-Number(el('step').value),pair=comparison()
      drawing(pair,pair.map(p=>Tissue.law(p)(n)),Math.min(1,progress*1.65))
    }
    frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
}
function download(name,text){
  const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function saveModel(){
  const inputs=['kind',...Object.keys(Tissue.ranges)]
  const lines=[['side',...inputs,'left','effective_gf','required_g','margin_g','limiting','support','gap_mm','actual_change_mm','leader_mm','feed','both']]
  comparison().forEach((p,i)=>Tissue.scan(p).forEach(v=>{
    lines.push([i?'new':'original',...inputs.map(k=>p[k]),v.n,v.load,v.need,v.margin,v.limiting,+v.base,v.gap,v.close,v.leader,v.feed,+v.joint])
  }))
  download('model-'+kind+'.csv',lines.map(r=>r.map(v=>typeof v==='number'?+v.toFixed(6):v).join(',')).join('\n')+'\n')
}
function events(){
  el('out-range').textContent=windowSize+t(' sheets',' 张')
  const a=FILM.filter(r=>r.drop_left&&r.drop_left<=windowSize).length
  const b=FILM.filter(r=>r.lift_left&&r.lift_left<=windowSize).length
  const W=el('eventmap').clientWidth<560?400:790,h=336,dx=(W-124)/60,xx=n=>85+(60-n)*dx
  let d='<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+t('Positions in eight soft packs','八种软包的事件位置')+'" fill="#123344" font-size="15">'
  d+='<rect x="'+xx(windowSize)+'" width="'+(dx*windowSize)+'" height="265" y="31" fill="#dcefe7"/>'
  for(const n of [60,50,40,30,20,10,1]){
    const x=xx(n)
    d+='<path d="M'+x+' 30V296" stroke="#b1c3c3"/><text text-anchor="middle" x="'+x+'" y="20">'+n+'</text>'
  }
  FILM.forEach((r,i)=>{
    const y=48+i*32+(i>3?10:0)
    d+='<text x="8" y="'+(y+5)+'">'+r.id+'</text><path d="M55 '+y+'H'+(W-18)+'" stroke="#96afa9"/>'
    if(r.drop_left){const x=xx(r.drop_left);d+='<circle fill="#974600" cx="'+x+'" cy="'+y+'" r="6"/><text x="'+(x-12)+'" text-anchor="end" y="'+(y-6)+'">'+r.drop_left+'</text>'}
    if(r.lift_left){const x=xx(r.lift_left);d+='<path d="M'+x+' '+(y-8)+'l8 13h-16Z" fill="#123344"/><text x="'+(x+10)+'" y="'+(y-6)+'">'+r.lift_left+'</text>'}
  })
  d+='<circle cx="14" cy="318" r="6" fill="#974600"/><text x="30" y="323">'+t('First drop','首次回落')+'</text><path d="M165 310l8 13h-16Z"/><text x="181" y="323">'+t('Reported lift','带包位置')+'</text></svg>'
  el('eventmap').innerHTML=d
  el('captured').textContent=zh?'从余 '+windowSize+' 张开始，可覆盖 '+a+' / 6 个首次回落位置和 '+b+' / 4 个带包位置。':'Starting with '+windowSize+' left catches '+a+' of 6 first drops and '+b+' of 4 reported lifts.'
}
const field=k=>el('entry').elements.namedItem(k)
const problem={
 field:['Use the CSV template without extra columns.','请使用模板，不增加列。'],
 series:['Start the ID with a letter. Use up to 24 letters, digits, hyphens or underscores.','编号以英文字母开头，最多 24 位，可用英文字母、数字、横线或下划线。'],
 trial:['Enter a whole attempt number from 1 to 99999.','尝试序号填 1 到 99999 的整数。'],
 left:['Enter 1 to 5000 tissues before the pull.','抽前余量填 1 到 5000 的整数。'],
 out:['Enter the whole count removed, from 0 to the starting count.','取走张数填从 0 到抽前余量的整数。'],
 next_mm:['Measure the next tip in mm (0 to 500), mark it unmeasured, or leave blank if no handoff applies.','外露长度填 0 至 500 毫米，未测可勾选。未取出或已抽完时留空。'],
 duplicate:['This attempt ID already exists. Change the ID or attempt number.','序号已存在，请换编号或尝试序号。'],
 sequence:['Continue in order with the same arm and subtract actual removals. Use another ID for another pack.','连续试验需按序号、同一条件和实际取走数登记。换包请换编号。'],
 header:['Use the exact columns from the blank CSV.','请使用空白 CSV 的原始列名与顺序。'],
 empty:['The file contains no attempts.','文件没有实测行。'],
 size:['Limit the file to 1.5 MB and the log to 5000 attempts.','文件最多 1.5 MB，总计最多 5000 行。'],
 grip:['Use a whole target from 1 to 120 mm.','门槛请填 1 至 120 毫米的整数。'],
 file:['Cannot read this file. Choose a CSV.','无法读取该文件，请选择 CSV。']
}
function say(s,error=false){
  el('message').className=error?'notice error':'notice'
  el('message').textContent=s
}
function report(e,focus=false){
  const name=e.code
  const desc=problem[name]||[name+' needs a valid value. See the protocol.',name+' 需要有效数值，请参照试验说明。']
  const lead=e.line&&!focus?t('Line ','第 ')+e.line+t('. ',' 行。'):''
  say(lead+t(...desc),true)
  if(focus&&field(name)&&!field(name).disabled)field(name).focus()
}
function updateTip(){
  const out=field('out').value.trim()
  const na=out!==''&&(+out===0||+out===+field('left').value)
  if(na)el('unsure').checked=false
  el('unsure').disabled=na
  field('next_mm').disabled=na||el('unsure').checked
  if(na)field('next_mm').value=''
}
function tab(labels,tableRows){
  return '<table><thead><tr>'+labels.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+
    tableRows.map(r=>'<tr>'+r.map(v=>'<td>'+(v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function logs(){
  const grip=Number(el('fieldGrip').value)
  el('export').disabled=el('clear').disabled=!rows.length;el('undo').disabled=!history.length
  el('records').hidden=!rows.length
  el('raw').innerHTML=rows.length?tab(Logbook.keys,rows.map(r=>Logbook.keys.map(k=>r[k]))):''
  if(!Number.isInteger(grip)||grip<1||grip>120){
    el('logsummary').textContent=t(...problem.grip)
    return
  }
  if(!rows.length){el('logsummary').textContent=t('No observations yet. The model never fills this log.','尚无实测记录。模型不会向表内写入数据。');return}
  const names=zh?['试验','次数','成功','待定','带起','连抽','撕破','没抽出','辅助','回落','短头','可抓','未测','不适用','平稳','平稳待定']:
    ['Group','Pulls','Clean','Unknown','Lift','Multi','Tear','No out','Assist','Hidden','Short','Ready','Missing','N/A','Steady','Steady ?']
  el('logsummary').innerHTML='<p>'+rows.length+t(' observations. A pull may have several problems. Scroll for all columns.',' 条记录。同一抽可有多项失败，横向滚动查看全部。')+'</p><div class="scroll">'+
    tab(names,Logbook.summary(rows,grip).map(g=>[(g.mode==='run'?t('Run','连续'):t('Reload','重装'))+' · '+(g.kind==='box'?t('Box','硬盒'):t('Pack','软包'))+' · '+g.arm,
      g.trials,g.clean,g.unknown,g.lifts,g.multi,g.torn,g.no_out,g.assisted,g.hidden,g.short,g.ready,g.missing,g.na,g.steady,g.steady_unknown]))+'</div>'
}
function add(additions,restore=null){
  const checked=Logbook.validate([...rows,...additions])
  history.push({length:rows.length,restore});rows=checked;counter++
  logs();say(t('Added ','已添加 ')+additions.length+t('. Total attempts ', ' 条。总次数 ')+rows.length+'.')
}
el('entry').addEventListener('submit',e=>{
  e.preventDefault()
  const r=Object.fromEntries(Logbook.keys.map(k=>[k,field(k).value]))
  if(el('unsure').checked)r.next_mm='?'
  try{
    const clean=Logbook.parse(r)
    add([clean],clean)
    field('trial').value=clean.trial+1
    if(clean.mode==='run')field('left').value=clean.left===clean.out?'':clean.left-clean.out
    for(const k of ['mass_g','gap_mm','tear','lift','slide_mm','out','assist','next_mm'])field(k).value=''
    el('unsure').checked=false;updateTip()
    if(clean.out===clean.left&&clean.mode==='run')say(t('Run complete. Change the ID before starting a new pack.','本包已抽完。新包请换编号。'))
  }catch(e){report(e,true)}
})
for(const k of ['left','out'])field(k).oninput=updateTip
el('unsure').onchange=updateTip
el('fieldGrip').oninput=logs
el('import').onclick=()=>el('file').click()
el('file').onchange=async e=>{
  const [file]=e.target.files
  if(!file)return
  const version=counter
  el('import').disabled=true
  try{
    if(file.size>1500000)throw {code:'size'}
    const input=Logbook.read(await file.text())
    if(version!==counter){say(t('Log changed. Reimport to confirm.','记录已变更，请重新导入。'),true);return}
    add(input)
  }catch(e){report(e.code&&Logbook.codes.includes(e.code)?e:{code:'file'})}
  finally{el('file').value='';el('import').disabled=false}
}
el('export').onclick=()=>download('pulls.csv',Logbook.write(rows))
el('undo').onclick=()=>{
  if(!history.length)return
  const {length,restore}=history.pop()
  rows=rows.slice(0,length)
  if(restore){
    for(const k of Logbook.keys)field(k).value=restore[k]===null||restore[k]==='?'?'':restore[k]
    el('unsure').checked=restore.next_mm==='?'
    updateTip()
  }
  counter++;logs();say(t('Last addition removed.','已撤销最近一次添加。'))
}
el('clear').onclick=()=>{
  if(!rows.length||!confirm(t('Clear all observations in this tab? Export first to keep them.','清空当前标签页所有记录？如需保留请先导出。')))return
  rows=[];history=[];counter++;logs();say(t('Log cleared.','已清空记录。'))
}
function language(){
  document.documentElement.lang=zh?'zh-Hans':'en'
  document.title=t('The Last Ten','最后十抽')
  el('lang').lang=zh?'en':'zh-Hans'
  el('lang').textContent=zh?'English':'中文'
  for(const o of document.querySelectorAll('option[data-zh]')){
    if(!o.hasAttribute('data-en'))o.dataset.en=o.textContent
    o.textContent=zh?o.dataset.zh:o.dataset.en
  }
  sync();render();playLabel();events();logs();say('')
}
el('step').oninput=()=>{stop();render()}
el('timeline').onclick=e=>{
  if(e.target.dataset.at){stop();el('step').value=20-Number(e.target.dataset.at);render()}
}
el('default').onclick=reset
el('comparePull').onclick=()=>{
  stop();Object.assign(config,{from:30,angle:0,add:0,close:0});sync();render()
}
el('play').onclick=play
el('saveModel').onclick=saveModel
el('lang').onclick=()=>{stop();zh=!zh;language()}
el('format').onclick=e=>{
  const k=e.target.closest('button')?.dataset.kind
  if(k&&kind!==k){kind=k;reset()}
}
window.addEventListener('resize',()=>{events();if(!active)render()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stop();render()}})
mount();reset();language();updateTip()
})()
