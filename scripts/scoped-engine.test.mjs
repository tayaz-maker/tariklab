import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {PROPOSALS,applyAction,create} from '../public/games/next-wave.js';

// Recorded with the engine as it stood before the closed games left it (d7666b7e): Apartman must still decide the same.
test('Apartman plays out exactly as before',()=>{
 const roll=(s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)(7),hash=createHash('sha256');
 for(let run=0;run<12;run++){
  const state=create('apartman');
  for(let step=0;step<180;step++){
   const open=state.issues.filter(row=>row.status==='acik'),story=state.activeEvent&&!state.activeEvent.resolved?state.activeEvent:null;
   const pick=list=>list[Math.floor(roll()*list.length)];
   const moves=['advance','meeting',`proposal:${pick(PROPOSALS).id}`,`focus:${pick(open)?.id}`,`prepare:${pick(open)?.id}`,
    story?`event-choice:${story.chainId}:${story.nodeId}:${pick(story.choices||[])?.id}`:'advance'];
   applyAction('apartman',state,pick(moves));
  }
  hash.update(JSON.stringify(state));
 }
 assert.equal(hash.digest('hex'),'3d1f45181ed29a19c5dc14c284d214b010706ee197706a9dc7190ada90de26e7');
});
for(const scope of ['','unknown','apartman','son-kasaba'])
 test(`scoped engine keeps ${scope||'Node'} API and own save roundtrip`,()=>{
  const code=`import assert from 'node:assert/strict';
  const scope=${JSON.stringify(scope)};
  if(scope)globalThis.document={body:{dataset:{game:scope}}};
  const m=await import('./public/games/next-wave.js');
  const loads=scope!=='son-kasaba';
  if(loads){
   const state=m.create('apartman');assert.ok(m.validate(state,'apartman'));
   const restored=m.normalize('apartman',JSON.parse(JSON.stringify(state)));assert.ok(m.validate(restored,'apartman'));
  }
  assert.equal(m.RESIDENTS!==undefined,loads,'Son Köy loads none of Apartman\\'s data');
  `;
  const result=spawnSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
 });
