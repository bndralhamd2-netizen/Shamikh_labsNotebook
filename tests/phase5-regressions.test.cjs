'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const ui=fs.readFileSync(path.join(root,'phase2-ui.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'phase2-ui.css'),'utf8');

test('template controls follow canonical title, domain, and status fields',()=>{
  assert.ok(html.indexOf('id="fTitle"') < html.indexOf('id="fCategory"'));
  assert.ok(html.indexOf('id="fCategory"') < html.indexOf('id="fStatus"'));
  assert.match(ui,/statusWrap\.after\(templateWrap,keywordsWrap,fields\)/);
  assert.doesNotMatch(ui,/grid\.prepend\(fields\);grid\.prepend\(keywordsWrap\);grid\.prepend\(templateWrap\)/);
});
test('sidebar and Phase 2 navigation share a stateful route handler',()=>{
  assert.match(html,/window\.shamikhP2SetView==='function'\)\{window\.shamikhP2SetView\(v\)/);
  assert.match(ui,/overlayStates\.set\(activeViewName/);
  assert.match(ui,/document\.querySelectorAll\('\.modal-backdrop\.open'\)\.forEach\(x=>x\.classList\.remove\('open'\)\)/);
  assert.match(ui,/for\(const id of overlayStates\.get\(name\)\|\|\[\]\).*classList\.add\('open'\)/);
  assert.match(ui,/scrollPositions\.set\(activeViewName,window\.scrollY\|\|0\)/);
});
test('dashboard metrics are accessible buttons mapped to the required destinations',()=>{
  assert.match(ui,/\['Domains',x\.totalDomains,'domains'\],\['Records',x\.totalRecords,'knowledge'\],\['Resources',x\.totalResources,'evidence'\],\['Trash',x\.trashItems,'trash'\]/);
  assert.match(ui,/<button type=\\"button\\" class=\\"stat stat-link\\" data-p2-stat-view=/);
  assert.match(ui,/const metric=e\.target\.closest\('\[data-p2-stat-view\]'\)/);
  assert.match(css,/\.stat-link:focus-visible/);
  assert.match(css,/\.stat-link:active/);
});
test('Drive Picker uses least-privilege scope and links the original selected file',()=>{
  assert.match(ui,/scope:'https:\/\/www\.googleapis\.com\/auth\/drive\.file'/);
  assert.match(ui,/\.setAppId\(cfg\.appId\)/);
  assert.match(ui,/\.setDeveloperKey\(cfg\.apiKey\)/);
  assert.match(ui,/\.setOrigin\(window\.location\.origin\)/);
  assert.match(ui,/post\('linkDriveFile',\{[\s\S]*?driveFileId:doc\.id/);
  assert.doesNotMatch(ui,/post\('uploadEvidence',[\s\S]{0,150}driveFileId:doc\.id/);
});
test('upload failures retain the backend per-file validation details',()=>{
  assert.match(ui,/r\.result\?\.results\?\.filter\(x=>!x\.ok\)/);
  assert.match(ui,/Upload failed: '\+detail/);
});
