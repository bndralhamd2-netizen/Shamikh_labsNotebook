'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {test}=require('node:test');
const {translateText}=require('../phase2-i18n.js');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

test('English remains unchanged and common interface labels translate to Arabic',()=>{
  assert.equal(translateText('Knowledge Base','en'),'Knowledge Base');
  assert.equal(translateText('Knowledge Base','ar'),'قاعدة المعرفة');
  assert.equal(translateText('Save record & document','ar'),'حفظ السجل والمستند');
  assert.equal(translateText('＋ Dashboard','ar'),'＋ لوحة المعلومات');
});
test('dynamic values and technical content remain intact',()=>{
  assert.equal(translateText('Saved domain Test Lab.','ar'),'تم حفظ المجال Test Lab.');
  assert.equal(translateText('Authorized as test@example.test.','ar'),'مصرح به كـ test@example.test.');
  assert.equal(translateText('Drive','ar'),'Drive');
  assert.equal(translateText('PICKER_APP_ID','ar'),'PICKER_APP_ID');
  assert.equal(translateText('Original CLI command','ar'),'Original CLI command');
});
test('all visible static interface text is localized except approved technical text',()=>{
  const body=html.replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<style\b[\s\S]*?<\/style>/gi,'');
  const visible=[...body.matchAll(/>([^<>]+)</g)].map(m=>m[1].replace(/\s+/g,' ').trim()).filter(x=>x&&/[A-Za-z]{3}/.test(x));
  const keep=new Set([
    'SHAMIKH LABS · v5.0','Python','JavaScript','HTML','CSS','Java','Dart','SQL','Bash',
    'PowerShell','YAML','JSON','Cisco IOS CLI','Linux CLI','Google Apps Script',
    'Google Sheets','Google Drive','Google Docs','Drive','HTTP','OCR','PDF','HTML report'
  ]);
  const untranslated=[...new Set(visible)].filter(x=>translateText(x,'ar')===x&&!keep.has(x));
  assert.deepEqual(untranslated,[]);
});
test('the bilingual module loads before dynamic UI and keeps the saved language selector',()=>{
  assert.ok(html.indexOf('phase2-i18n.js')<html.indexOf('phase2-ui.js'));
  assert.match(html,/localStorage\.getItem\('sl_language'\)/);
  assert.match(html,/localStorage\.setItem\('sl_language'/);
});
