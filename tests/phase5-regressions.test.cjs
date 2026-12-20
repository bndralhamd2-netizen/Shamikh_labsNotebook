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

test('navigation hides overlays away from a view and restores its unsaved form state',()=>{
  const start=ui.indexOf('  function setView(name){');
  const end=ui.indexOf('  window.shamikhP2SetView=setView;',start);
  assert.ok(start>=0&&end>start,'shared view controller should be extractable');
  const setViewSource=ui.slice(start,end);
  const classList=initial=>{const values=new Set(initial||[]);return{add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x),toggle:(x,force)=>{const on=force===undefined?!values.has(x):force;if(on)values.add(x);else values.delete(x);return on;}}};
  const names=['dashboard','knowledge','skills','experiments','evidence','activity','reports','settings','p2domains','p2search','p2trash','p2templates'];
  const views=names.map(name=>({id:'view-'+name,classList:classList(name==='dashboard'?['active']:[])}));
  const recordModal={id:'recordModal',classList:classList(['open']),unsavedTitle:'Unsaved draft'};
  const backdrops=[recordModal];
  const nav=names.map(name=>({dataset:{p2View:name.replace(/^p2/, '')},classList:classList()}));
  const sidebarNav=names.map(name=>({dataset:{view:name.replace(/^p2/, '')},classList:classList()}));
  const pageTitle={textContent:''},sidebar={classList:classList(['open'])};
  const byId=id=>id==='sidebar'?sidebar:id==='pageTitle'?pageTitle:views.find(v=>v.id===id)||backdrops.find(v=>v.id===id);
  const documentStub={querySelectorAll(selector){if(selector==='.modal-backdrop.open')return backdrops.filter(x=>x.classList.contains('open'));if(selector==='.view')return views;if(selector==='[data-p2-view]')return nav;if(selector==='.nav button')return sidebarNav;return[];},getElementById:byId};
  const windowStub={scrollY:440,scrollTo(_left,top){this.scrollY=top;}};
  const overlayStates=new Map(),scrollPositions=new Map();
  const setView=new Function('document','$','window','activeViewName','overlayStates','scrollPositions','loadDomains','loadTrash','loadTemplates','requestAnimationFrame',setViewSource+';return setView;')(documentStub,id=>byId(id),windowStub,'dashboard',overlayStates,scrollPositions,()=>{},()=>{},()=>{},fn=>fn());
  setView('domains');
  assert.equal(recordModal.classList.contains('open'),false);
  assert.equal(views.find(v=>v.id==='view-p2domains').classList.contains('active'),true);
  recordModal.unsavedTitle='Unsaved draft with edits';
  windowStub.scrollY=30;
  setView('search');
  assert.equal(recordModal.classList.contains('open'),false);
  setView('dashboard');
  assert.equal(recordModal.classList.contains('open'),true);
  assert.equal(recordModal.unsavedTitle,'Unsaved draft with edits');
  assert.equal(windowStub.scrollY,440);
});
