'use strict'
const fs=require('node:fs'),log=require('../src/log')
try{
  const filename=process.argv[2],grip=Number(process.argv[3]??20)
  if (!filename||fs.statSync(filename).size>1500000)throw Error('Supply one record file of at most 1.5 MB.')
  const rows=log.read(fs.readFileSync(filename,'utf8'))
  console.log(JSON.stringify(require('../src/analyse').report(rows,grip),null,2))
}catch(e){console.error(e.message);process.exitCode=1}
