'use strict'
const fs=require('node:fs'),path=require('node:path')
const src=path.resolve(__dirname,'..')
const dest=process.env.STUDY_OUT||src
const read=s=>fs.readFileSync(path.join(src,s),'utf8')
const font=fs.readFileSync(path.join(src,'site/SourceSerif4-Regular.woff2')).toString('base64')
const css=read('site/style.css').replace('@@FONT@@',font)
const film=fs.readFileSync(path.join(dest,'data/positions.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(line=>{
  const [id,,drop,lift]=line.split(',')
  return {id,drop_left:+drop||null,lift_left:+lift||null}
})
const yn='<option data-zh="请选择" value="">Select</option><option value="0" data-zh="否">No</option><option value="1" data-zh="是">Yes</option>'
const js='const FILM='+JSON.stringify(film)+';\n'+['src/model.js','src/log.js','site/plate.js','site/app.js'].map(read).join('\n;\n')
let page=read('site/page.html').replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,'<span class="en">$1</span><span class="cn">$2</span>')
  .replaceAll('@@YN@@',yn).replace('@@CSS@@',()=>css).replace('@@SCRIPT@@',()=>js)
if(page.includes('@@'))throw Error('Unfilled template')
const notice=read('LICENSE')+'\n'+read('site/OFL.txt')
page+='\n<!--\n'+notice.replaceAll('--','—')+'\n-->\n'
fs.writeFileSync(path.join(dest,'index.html'),page)
console.log('Packed',Buffer.byteLength(page),'bytes')
