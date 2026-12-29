'use strict'
const fs=require('node:fs'),{chromium}=require('playwright')
const edge='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
module.exports=()=>chromium.launch({
  executablePath:process.env.BROWSER_BIN||(fs.existsSync(edge)?edge:undefined),
  headless:true,chromiumSandbox:true
})
