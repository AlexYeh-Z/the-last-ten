'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {extrude}=require('../tools/models')
const scenes=require('../src/scenes')
const read=name=>fs.readFileSync(name,'utf8')
const bin=name=>fs.readFileSync(name)

test('each fixture has outward winding, two incidences per edge, nominal volume and envelope',()=>{
  for(const rise of [10,20,30]){
    const b=bin('models/rail-'+rise+'.stl')
    assert.ok(b.equals(extrude(rise)))
    assert.equal(b.readUInt32LE(80),28)
    assert.equal(b.length,84+28*50)
    const points=[],edges=new Set()
    const cross=(a,b)=>[0,1,2].map(i=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
    const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0)
    let volume6=0
    for(let i=84;i<b.length;i+=50){
      const [normal,a,c,d]=[0,12,24,36].map(k=>[0,4,8].map(j=>b.readFloatLE(i+k+j)))
      const area=cross(c.map((x,j)=>x-a[j]),d.map((x,j)=>x-a[j]))
      assert.ok(dot(normal,area)>0)
      assert.ok(Math.abs(dot(normal,normal)-1)<1e-6)
      volume6+=dot(a,cross(c,d))
      points.push(a,c,d)
      for(const [from,to] of [[a,c],[c,d],[d,a]]){
        const id=from+'|'+to
        assert.ok(!edges.has(id))
        edges.add(id)
      }
    }
    assert.equal(edges.size,84)
    for(const e of edges)assert.ok(edges.has(e.split('|').reverse().join('|')))
    assert.equal(volume6,6*(52+2*rise)*76)
    assert.deepEqual([0,1,2].map(i=>Math.min(...points.map(v=>v[i]))),[0,0,0])
    assert.deepEqual([0,1,2].map(i=>Math.max(...points.map(v=>v[i]))),[14,rise+2,76])
  }
  for(const invalid of [[5],[9.5],[46],[10,20],[15,Infinity]])assert.throws(()=>extrude(...invalid),RangeError)
})

test('every animated WebP includes full timing, canvas, loop and scene provenance',()=>{
  const holds=[1800]
  for(let n=10;n>0;n--)holds.push(...Array(11).fill(60),n===1?2300:n===2?1400:680)
  for(const {name} of scenes){
    const b=bin('media/'+name+'.webp')
    assert.equal(b.toString('ascii',0,4),'RIFF')
    assert.equal(b.readUInt32LE(4)+8,b.length)
    assert.equal(b.toString('ascii',8,12),'WEBP')
    const chunks=[]
    let i=12
    while(i<b.length){
      const type=b.toString('ascii',i,i+4),n=b.readUInt32LE(i+4)
      const body=b.subarray(i+8,i+8+n)
      assert.equal(body.length,n)
      chunks.push({type,body})
      i+=8+n+(n%2)
    }
    assert.equal(i,b.length)
    const first=k=>chunks.find(c=>c.type===k).body
    const spec=first('VP8X')
    assert.equal(spec[0]&2,2)
    assert.equal(spec.readUIntLE(4,3)+1,960)
    assert.equal(spec.readUIntLE(7,3)+1,770)
    assert.equal(first('ANIM').readUInt16LE(4),0)
    const frames=chunks.filter(c=>c.type==='ANMF').map(c=>c.body)
    assert.equal(frames.length,121)
    assert.deepEqual(frames.map(body=>body.readUIntLE(12,3)),holds)
    for(const frame of frames){
      assert.ok(frame.readUIntLE(0,3)*2+frame.readUIntLE(6,3)+1<=960)
      assert.ok(frame.readUIntLE(3,3)*2+frame.readUIntLE(9,3)+1<=770)
    }
    assert.ok(first('XMP ').includes('tools/movies.js'))
    assert.ok(first('XMP ').includes(name))
  }
})

test('nine-page guide is distributed with all 350 named fields empty',()=>{
  const pdf=bin('output/pdf/the-last-ten.pdf').toString('latin1')
  assert.ok(pdf.startsWith('%PDF-'))
  assert.equal(pdf.match(/\/Type \/Page\b/g).length,9)
  assert.equal(pdf.match(/\/Subtype \/Widget\b/g).length,350)
  assert.equal(pdf.match(/^\/V \(\)$/gm).length,350)
  assert.equal(pdf.match(/^\/DV \(\)$/gm).length,350)
  const keys=Array.from(pdf.matchAll(/^\/T \((.+)\)$/gm),m=>m[1].replaceAll('\\137','_'))
  assert.equal(new Set(keys).size,350)
  assert.equal(keys.filter(x=>x.startsWith('bench_')).length,146)
  assert.equal(keys.filter(x=>x.startsWith('run_')).length,204)
  assert.doesNotMatch(pdf,/\/(?:JavaScript|SubmitForm|Launch)\b/)
})

test('reader is self-contained and contains the current study, logging code and licenses',()=>{
  const html=read('index.html')
  assert.ok(html.includes("connect-src 'none'"))
  assert.ok(html.includes("form-action 'none'"))
  assert.ok(html.includes(bin('site/SourceSerif4-Regular.woff2').toString('base64')))
  for(const source of ['src/model.js','src/log.js','site/plate.js','site/app.js']){
    assert.ok(html.includes(read(source)))
  }
  for(const license of ['LICENSE','site/OFL.txt'])assert.ok(html.includes(read(license).replaceAll('--','—')))
  assert.doesNotMatch(html,/<(?:script|iframe|img|source)\b[^>]*\bsrc\s*=\s*['"]https?:|<link\b[^>]*\bhref=["']https?:|@@[A-Z]+@@/i)
  assert.match(html,/最后十抽/)
  assert.match(html,/The Last Ten/)
  for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'))
})

test('local Markdown links, images, anchors and versioned delivery paths resolve',()=>{
  const dirs=['.','docs','models','.github/ISSUE_TEMPLATE']
  let count=0
  for(const dir of dirs)for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.md'))){
    const file=path.join(dir,name)
    for(const [,link] of read(file).matchAll(/\]\(([^)\s]+)\)/g)){
      if(link.startsWith('https://'))continue
      const [relative,anchor]=link.split('#')
      const target=relative?path.join(dir,decodeURIComponent(relative)):file
      assert.ok(!target.startsWith('..')&&!path.isAbsolute(target)&&fs.statSync(target).isFile(),file+' links to '+link)
      if(anchor){
        const headings=Array.from(read(target).matchAll(/^#+ (.+)$/gm),m=>m[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'))
        assert.ok(headings.includes(anchor),file+' links to '+link)
      }
      count++
    }
  }
  assert.ok(count>50)
  const version=JSON.parse(read('package.json')).version
  assert.ok(read('CITATION.cff').includes('\nversion: '+version+'\n'))
  const urls=read('README.md')+read('docs/REPRODUCE.md')
  const base='https://github.com/AlexYeh-Z/the-last-ten/releases/download/v'+version+'/'
  for(const suffix of ['index.html','the-last-ten-v'+version+'.zip','the-last-ten-v'+version+'.zip.sha256']){
    assert.ok(urls.includes(base+suffix))
  }
})
