'use strict'
// No optional packages. Rebuild to a private temporary directory and keep it on mismatch.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'last-ten-check-'))
const expected=[
  ...['angles','cases','coverage','films','grid','positions','reference','stress','windows'].map(x=>'data/'+x+'.csv'),
  'examples/plan.csv',
  ...['angle','brackets','cartons','coverage','failures','window'].map(x=>'figures/'+x+'.svg'),
  ...[10,20,30].map(x=>'models/rail-'+x+'.stl'),
  'index.html'
]
try{
  for(const command of ['study/run.js','tools/figures.js','tools/models.js','tools/build.js']){
    execFileSync(process.execPath,[command],{
      cwd:root,env:{...process.env,STUDY_OUT:folder},stdio:'inherit'
    })
  }
  const changed=[]
  for(const name of expected){
    const reference=fs.readFileSync(path.join(root,name))
    const candidate=fs.readFileSync(path.join(folder,name))
    if(!reference.equals(candidate)){
      let i=0
      while(i<Math.min(reference.length,candidate.length)&&reference[i]===candidate[i])i++
      changed.push(name+' at byte '+(i+1))
    }
  }
  if(changed.length)throw Error('Differences\n'+changed.join('\n'))
  console.log('Compared '+expected.length+' regenerated files, byte for byte.')
  fs.rmSync(folder,{recursive:true,force:false})
}catch(error){
  console.error('Inspect the regenerated files in '+folder)
  throw error
}
