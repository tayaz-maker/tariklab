import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(readFileSync('scripts/fixtures/lossless-sources.json','utf8'));
test('source-only gzip transport preserves all original bytes',()=>{
 assert.equal(Object.keys(manifest).length,108);let original=0,compressed=0;
 for(const [path,expected] of Object.entries(manifest)){
  const packed=readFileSync(path+'.gz'),bytes=gunzipSync(packed);
  assert.equal(bytes.length,expected.before,path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),expected.sha256,path);
  assert.ok(!existsSync(path),`${path}: one copy, the packed one`);
  original+=bytes.length;compressed+=packed.length;
 }
 assert.ok(original-compressed>14_000_000);
});
test('every old Boardworld save is on the list',()=>{
 const folder='scripts/fixtures/boardworld/';
 const saves=readdirSync(folder).filter(name=>!name.endsWith('.mjs'));
 assert.equal(saves.length,107);
 for(const name of saves){assert.match(name,/\.json\.gz$/);assert.ok(manifest[folder+name.slice(0,-3)],name);}
});
