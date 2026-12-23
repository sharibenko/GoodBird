import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
import {divisions} from "../public/valentines/ranking.mjs";

test("Valentine’s ranks low scores, excludes pending teams and keeps ties within each half",()=>{
  const teams=[54,40,40,null,48,49].map((score,i)=>({score,name:String(i)}));
  const [upper,lower]=divisions(teams);
  assert.deepEqual(upper.map(t=>[t.score,t.place]),[[40,1],[40,1],[48,3]]);
  assert.deepEqual(lower.map(t=>t.score),[49,54]);
});
test("Valentine’s saves and corrects one score per team, rejects stale and unauthorized writes",async()=>{
  const ctx=vm.createContext({LockService:{getScriptLock:()=>({waitLock(){},hasLock:()=>true,releaseLock(){}})},SpreadsheetApp:{flush(){}},PropertiesService:{getScriptProperties:()=>({getProperty:()=>"test"})}});
  vm.runInContext(await readFile("valentines/Code.gs","utf8"),ctx);
  let raw="";
  ctx.sheet_=()=>({getRange:()=>({getValue:()=>raw,setValue:v=>{raw=v}})});
  ctx.reply_=x=>x;
  const post=(revision,score,pin="test",remove=false)=>ctx.doPost({postData:{contents:JSON.stringify({revision,pin,event:"valentines-doubles-2027",team:{name:"Pair",id:"one",score},remove})}});
  assert.equal(post(0,55,"wrong").ok,false);
  assert.equal(post(0,null).ok,true);
  assert.equal(post(1,53).ok,true);
  assert.equal(post(1,54).ok,false);
  assert.equal(post(2,50).state.teams.length,1);
  assert.equal(ctx.doGet().state.teams[0].score,50);
  assert.equal(post(3,50,"test",true).state.teams.length,0);
});
