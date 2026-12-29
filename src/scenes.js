'use strict'
const Scenes=[
  {name:'pack-pull',kind:'pack',arms:{left:{force:70,angle:30,add:100},right:{force:70,angle:0,add:100}}},
  {name:'box-gap',kind:'box',arms:{left:{add:100},right:{add:100,close:20}}},
  {name:'box-pull',kind:'box',arms:{left:{angle:30,add:10},right:{angle:0,add:10}}},
  {name:'pack-base',kind:'pack',arms:{left:{force:15},right:{force:15,add:20}}}
]
if(typeof module!=='undefined')module.exports=Scenes
