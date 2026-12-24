import test from "node:test";
import assert from "node:assert/strict";
import { assertReadableDashboardLayout, summarizeLayoutEntryCost } from "./tc-sim-job-start-layout.mjs";
const rows=width=>["Gelen kutusu","Önemli kişiler"].map(text=>({text,width:width-50,height:18.2,row:{width,height:60},fontSize:14,lineHeight:18.2,lineCount:1}));
const snapshot=width=>({grid:{width,areas:"none",columns:`${width}px`},right:{width,row:"auto",column:"auto"},titles:rows(width)});
test("readability guard rejects the measured production one-letter columns even with zero page overflow",()=>{
 const production={grid:{width:737.609375,areas:'"week right" "history cases"',columns:"57.6094px 672px"},right:{width:57.609375,row:"right"},titles:rows(57.609375).map((t,i)=>({...t,width:7.609375,height:i?236.4375:200.0625,lineCount:(i?236.4375:200.0625)/18.2}))};
 assert.throws(()=>assertReadableDashboardLayout(production));
 // No accidental pass if one symptom is fixed while title geometry stays broken.
 assert.throws(()=>assertReadableDashboardLayout({...production,grid:{...production.grid,areas:"none"},right:{width:737.609375,row:"auto"}}),/squeezed|narrow|word|column/);
});
test("guard accepts readable row geometry at desktop and both mobile content widths; catches missing or tall titles",()=>{
 for(const width of [804,370,300])assert.equal(assertReadableDashboardLayout(snapshot(width)).titles.length,2);
 const missing=snapshot(300);missing.titles.pop();assert.throws(()=>assertReadableDashboardLayout(missing));
 const tall=snapshot(300);tall.titles[0].lineCount=11;assert.throws(()=>assertReadableDashboardLayout(tall),/unreadable column/);
});
test("CSS-only cold-entry cost sums actual ResourceTiming observations without inventing missing response bytes",()=>{
 const observed={navigation:[{transferSize:550,encodedBodySize:250}],resources:[{transferSize:624,encodedBodySize:324},{transferSize:0,encodedBodySize:40}]};
 assert.deepEqual(summarizeLayoutEntryCost(observed),{recordedRequestEntries:3,transferBytes:1174,encodedBodyBytes:614});
 assert.throws(()=>summarizeLayoutEntryCost(null));
 for(const invalid of [undefined,NaN,-1]) {
  assert.throws(()=>summarizeLayoutEntryCost({navigation:[{transferSize:550,encodedBodySize:invalid}],resources:[]}),/encodedBodySize/);
  assert.throws(()=>summarizeLayoutEntryCost({navigation:[{transferSize:invalid,encodedBodySize:250}],resources:[]}),/transferSize/);
 }
});
test("the home screen needs a readable room, sheet and leaf",()=>{
 const home=width=>({layoutVersion:3,viewport:{width,height:844},scene:{x:0,y:54,width,height:320},sheet:{x:width<600?0:width-420,y:500,width:Math.min(width,400),height:300},leaf:{x:width-120,y:470,width:96,height:112},
  titles:["Annenle vakit geçir","Dinlen"].map(text=>({text,x:70,y:520,width:160,height:20,fontSize:16,lineHeight:20,lineCount:1}))});
 for(const width of [1440,390,320])assert.equal(assertReadableDashboardLayout(home(width)).titles.length,2);
 assert.ok(assertReadableDashboardLayout({...home(390),story:true,titles:[]}),"behind a story window the sheet may be empty");
 for(const [spoil,reason] of [[v=>{v.scene=null;},/must exist/],[v=>{v.scene.height=40;},/too small to read/],[v=>{v.sheet.width=90;},/too narrow/],[v=>{v.sheet.x=60;},/leaves the screen/],[v=>{v.leaf.height=20;},/too small to tap/],[v=>{v.titles=[];},/offer something/],[v=>{v.titles[0].lineCount=9;},/unreadable column/],[v=>{v.titles[0].width=10;},/too narrow/]]){
  const value=home(390);spoil(value);assert.throws(()=>assertReadableDashboardLayout(value),reason);
 }
});
