(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const original = [...document.scripts].find(s => s.textContent.includes('DEFAULT_API_URL'));
  function getApiUrl(){return (localStorage.getItem('sl_api_url_v6') || ((original?.textContent.match(/DEFAULT_API_URL='([^']+)'/) || [])[1]) || '').trim();}
  const state = {domains: [], records: [], templates: [], resources: [], page: 1, pageSize: 20, query: '', type: '', domainId: ''};
  const navItems = [['dashboard','Home'],['domains','Domains'],['search','Search'],['trash','Trash'],['settings','Settings']];
  let activeViewName='dashboard';
  const overlayStates=new Map(),scrollPositions=new Map();
  function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function safeHref(v){const raw=String(v||'').trim();if(!raw)return'#';try{const u=new URL(raw,window.location.href);if((u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].indexOf(u.hostname)>=0))||u.username||u.password)return'#';return u.href}catch(_){return'#'}}
  function toast(msg,type=''){const t=$('toast');if(!t)return; t.textContent=window.shamikhLabsI18n?window.shamikhLabsI18n.translateText(msg,document.documentElement.dataset.uiLanguage||'en'):msg;t.className='toast show '+type;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.className='toast',6000);}
  function addStyle(){const l=document.createElement('link');l.rel='stylesheet';l.href='phase2-ui.css';document.head.appendChild(l);}
  function jsonp(action,params={}){return new Promise((resolve,reject)=>{const api=getApiUrl();if(!api)return reject(Error('Apps Script URL is not configured.'));const callback='slp2_'+crypto.randomUUID().replace(/-/g,'');const u=new URL(api);u.searchParams.set('action',action);u.searchParams.set('callback',callback);Object.entries(params).forEach(([k,v])=>u.searchParams.set(k,String(v??'')));const s=document.createElement('script');s.referrerPolicy='no-referrer';const timer=setTimeout(()=>done(Error('Apps Script request timed out. Check Google sign-in and deployment access.')),30000);function done(err,value){clearTimeout(timer);delete window[callback];s.remove();err?reject(err):resolve(value);}window[callback]=v=>v?.ok===false?done(Error(v.error||'Request denied. Sign in with the authorized Google account.')):done(null,v);s.onerror=()=>done(Error('Apps Script could not be reached.'));s.src=u.toString();document.head.appendChild(s);});}
  function post(action,payload={}){return new Promise((resolve,reject)=>{const api=getApiUrl();if(!api)return reject(Error('Apps Script URL is not configured.'));const id='slp2_'+crypto.randomUUID().replace(/-/g,''),idempotencyKey=payload.idempotencyKey||id;const frame=document.createElement('iframe'),form=document.createElement('form'),input=document.createElement('input');frame.name=id;frame.hidden=true;form.method='POST';form.action=api;form.target=id;form.hidden=true;input.type='hidden';input.name='payload';input.value=JSON.stringify({action,requestId:id,idempotencyKey,...payload});form.appendChild(input);document.body.append(frame,form);let attempts=0,finished=false;const cleanup=()=>{clearInterval(timer);form.remove();frame.remove();};const timer=setInterval(async()=>{if(finished)return;attempts++;try{const r=await jsonp('status',{requestId:id});const st=String(r.status||'');if(['succeeded','done','partial','failed'].includes(st)){finished=true;cleanup();if(st==='succeeded'||st==='done')resolve(r.result||r);else if(st==='partial')resolve(Object.assign({partial:true},r.result||r));else{const detail=r.result?.results?.filter(x=>!x.ok).map(x=>x.error||x.name||'A file failed').filter(Boolean).join('; ');const message=(r.result?.error==='No files were uploaded.'&&detail)?'Upload failed: '+detail:(r.result?.error||r.error||'Operation failed.');const error=Error(message);error.result=r.result;reject(error);}return;}}catch(e){if(e.message&&e.message.includes('authorized')){finished=true;cleanup();reject(e);return;}}if(attempts>=45&&!finished){finished=true;cleanup();const err=Error('No final operation status was received. Check the workspace before retrying.');err.status='unknown';reject(err);}},1500);try{form.submit();}catch(e){finished=true;cleanup();reject(e);}});}
  function injectViews(){const main=document.querySelector('main.main');if(!main)return;const top=document.createElement('nav');top.className='phase2-nav';top.setAttribute('aria-label','Primary');top.innerHTML=navItems.map(([id,label])=>`<button type="button" data-p2-view="${id}">${label}</button>`).join('');const bar=document.createElement('nav');bar.className='phase2-bottom';bar.setAttribute('aria-label','Mobile navigation');bar.innerHTML=navItems.map(([id,label],i)=>`<button type="button" data-p2-view="${id}"><span aria-hidden="true">${['⌂','◈','⌕','▱','⚙'][i]}</span>${label}</button>`).join('');const header=main.querySelector('.topbar');header?.after(top);main.appendChild(bar);const views=document.createElement('div');views.id='phase2Views';views.innerHTML=`
    <section class="view" id="view-p2domains"><div class="panel"><div class="panel-head"><div><h3>Domains</h3><div class="muted smalltext">Stable domain IDs keep record and Drive references intact when names change.</div></div></div><form id="p2DomainForm" class="form-grid"><input id="p2DomainId" type="hidden"><div class="form-field"><label for="p2DomainName">Name *</label><input id="p2DomainName" maxlength="120" required></div><div class="form-field"><label for="p2DomainDescription">Description</label><input id="p2DomainDescription" maxlength="500"></div><div class="form-field full form-actions"><button class="btn" type="button" id="p2DomainClear">Clear</button><button class="btn primary" type="submit">Save domain</button></div></form></div><div id="p2DomainList" class="cards"></div></section>
    <section class="view" id="view-p2search"><div class="panel"><div class="panel-head"><div><h3>Unified search</h3><div class="muted smalltext">Search uses the Sheets metadata index. Full-text document/OCR search is not enabled.</div></div></div><form id="p2SearchForm" class="toolbar"><input id="p2Query" placeholder="Titles, IDs, summaries, tags or keywords"><select id="p2Type"><option value="">All indexed types</option><option value="domain">Domains</option><option value="record">Records</option><option value="resource">Resources</option><option value="template">Templates</option></select><button class="btn primary">Search</button></form><div id="p2Results" class="phase2-list"></div><div class="phase2-pagination"><button class="btn" id="p2Previous">Previous</button><span class="phase2-status" id="p2PageInfo">Page 1</span><button class="btn" id="p2Next">Next</button></div></div></section>
    <section class="view" id="view-p2trash"><div class="panel"><div class="panel-head"><div><h3>Trash</h3><div class="muted smalltext">Restore items here. Permanent removal is intentionally not exposed until relationship and shared-file impact review is complete.</div></div><button class="btn" id="p2TrashRefresh">Refresh</button></div><div id="p2TrashList" class="phase2-list"></div></div></section>
    <section class="view" id="view-p2templates"><div class="panel"><div class="panel-head"><div><h3>Record templates</h3><div class="muted smalltext">Define typed fields in JSON. Supported types: text, textarea, number, date, url, boolean, select, code.</div></div></div><form id="p2TemplateForm" class="form-grid"><div class="form-field"><label for="p2TemplateName">Name *</label><input id="p2TemplateName" required></div><div class="form-field"><label for="p2TemplateDescription">Description</label><input id="p2TemplateDescription"></div><div class="form-field full"><label for="p2TemplateSchema">Schema JSON</label><textarea id="p2TemplateSchema" class="code-block" spellcheck="false">{"fields":[]}</textarea></div><div class="form-field full form-actions"><button class="btn primary">Save template</button></div></form><div id="p2TemplateList" class="phase2-list"></div></div></section>`;
    main.appendChild(views);
    const evidenceSection=$('view-evidence');if(evidenceSection){const panel=evidenceSection.querySelector('.panel');const note=document.createElement('div');note.className='phase2-login smalltext';note.textContent='Upload a new file (up to 5 MB) or link an existing file of any size directly from Google Drive without copying or duplicating it.';panel?.prepend(note);const evHeadBtn=$('uploadEvidenceBtn');if(evHeadBtn&&!$('p2LinkDriveBtn')){const wrap=document.createElement('div');wrap.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center';evHeadBtn.parentNode.insertBefore(wrap,evHeadBtn);evHeadBtn.textContent='Upload New File';wrap.appendChild(evHeadBtn);const linkBtn=document.createElement('button');linkBtn.className='btn';linkBtn.type='button';linkBtn.id='p2LinkDriveBtn';linkBtn.textContent='Select Existing Google Drive File';linkBtn.onclick=()=>openDrivePicker($('evidenceRecord')?.value||'');wrap.appendChild(linkBtn);}const toolbar=evidenceSection.querySelector('.toolbar');if(toolbar&&!$('p2ResourceTypeFilter')){const select=document.createElement('select');select.id='p2ResourceTypeFilter';select.setAttribute('aria-label','Filter resources by type');select.innerHTML='<option value="">All resource types</option><option>Documentation</option><option>Code</option><option>Evidence</option><option>References</option>';toolbar.appendChild(select);select.addEventListener('change',loadResources);}}
    const settings=$('view-settings');if(settings){const panel=settings.querySelector('.panel');const auth=document.createElement('div');auth.id='p2AuthInfo';auth.className='phase2-login';auth.style.marginBottom='14px';auth.innerHTML='<strong>Google account access</strong><div id="p2AuthStatus">Checking server authorization…</div><div class="phase2-actions" style="margin-top:10px"><button class="btn small" id="p2CheckAuth">Check access</button><a class="btn small" id="p2GoogleLogin" target="_blank" rel="noopener">Open Google access check</a></div>';panel?.prepend(auth);const templatesLink=document.createElement('button');templatesLink.className='btn';templatesLink.type='button';templatesLink.dataset.p2View='templates';templatesLink.textContent='Manage templates';panel?.appendChild(templatesLink);}
  }
  function setView(name){
    const titles={dashboard:'Dashboard',knowledge:'Knowledge Base',skills:'Skills',experiments:'Experiments',evidence:'Resources',activity:'Activity Log',reports:'Reports',settings:'Settings',domains:'Domains',search:'Search',trash:'Trash',templates:'Templates'};
    overlayStates.set(activeViewName,[...document.querySelectorAll('.modal-backdrop.open')].map(x=>x.id).filter(Boolean));
    scrollPositions.set(activeViewName,window.scrollY||0);
    document.querySelectorAll('.modal-backdrop.open').forEach(x=>x.classList.remove('open'));
    activeViewName=name;
    const viewId=({domains:'p2domains',search:'p2search',trash:'p2trash',templates:'p2templates'})[name]||name;
    document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+viewId));
    document.querySelectorAll('[data-p2-view]').forEach(x=>x.classList.toggle('active',x.dataset.p2View===name));
    document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===name));
    const pageTitle=$('pageTitle');if(pageTitle)pageTitle.textContent=titles[name]||'Workspace';
    document.getElementById('sidebar')?.classList.remove('open');
    for(const id of overlayStates.get(name)||[])document.getElementById(id)?.classList.add('open');
    overlayStates.delete(name);
    if(scrollPositions.has(name))requestAnimationFrame(()=>window.scrollTo(0,scrollPositions.get(name)));
    if(name==='domains')loadDomains();if(name==='trash')loadTrash();if(name==='templates')loadTemplates();
  }
  window.shamikhP2SetView=setView;
  async function loadDomains(){try{const d=await jsonp('bootstrap');state.domains=d.domains||[];state.records=d.records||[];syncDomainSelectors();drawDomains();}catch(e){$('p2DomainList').innerHTML=`<div class="empty">${esc(e.message)}</div>`;}}
  function syncDomainSelectors(){const active=state.domains.filter(d=>d.status==='active');[['fCategory',active,false],['category-knowledge',active,true]].forEach(([id,items,all])=>{const el=$(id);if(!el)return;const prior=el.value;el.replaceChildren();if(all){const o=document.createElement('option');o.value='';o.textContent='All categories';el.appendChild(o);}items.forEach(d=>{const o=document.createElement('option');o.value=d.name;o.textContent=d.name;o.dataset.domainId=d.id;el.appendChild(o);});if(items.some(d=>d.name===prior))el.value=prior;else if(!all&&items.length)el.value=items[0].name;});}
  function drawDomains(){const host=$('p2DomainList');if(!host)return;const rows=state.domains;host.innerHTML=rows.length?rows.map(d=>{const count=state.records.filter(r=>r.domainId===d.id||(!r.domainId&&r.category===d.name)).length;return`<article class="record-card"><div class="card-meta"><span class="tag">${esc(d.status)}</span><span class="tag">${count} loaded records</span></div><h3>${esc(d.name)}</h3><p>${esc(d.description||'No description')}</p><div class="muted smalltext">${esc(d.id)}</div><div class="card-actions"><button class="btn small" data-p2-edit-domain="${esc(d.id)}">Edit</button>${d.status==='active'?`<button class="btn small phase2-danger" data-p2-domain-status="archived" data-id="${esc(d.id)}">Archive</button>`:`<button class="btn small" data-p2-domain-status="active" data-id="${esc(d.id)}">Restore</button>`}<button class="btn small" data-p2-browse-domain="${esc(d.id)}">Search contents</button></div></article>`;}).join(''):'<div class="empty">No domains found. Create a domain to begin.</div>';}
  async function loadSearch(){const host=$('p2Results');host.innerHTML='<div class="empty">Searching indexed metadata…</div>';try{const d=await jsonp('search',{q:state.query,type:state.type,page:state.page,pageSize:state.pageSize,domainId:state.domainId});host.innerHTML=d.results.length?d.results.map(x=>`<div class="phase2-item"><div class="phase2-item-main"><strong>${esc(x.title||x.id)}</strong><small class="muted">${esc(x.type)} · ${esc(x.id)} · ${esc(x.summary||'')}</small></div>${x.url?'<a class="btn small" href="'+esc(safeHref(x.url))+'" target="_blank" rel="noopener">Open</a>':''}<span class="tag">${esc(x.status)}</span></div>`).join(''):'<div class="empty">No indexed results. Run the one-time `initializeShamikhLabs` setup in Apps Script to initialize schema and build the index.</div>';const pages=Math.max(1,Math.ceil(d.total/d.pageSize));$('p2PageInfo').textContent=`Page ${d.page} of ${pages} · ${d.total} results`;$('p2Previous').disabled=d.page<=1;$('p2Next').disabled=d.page>=pages;}catch(e){host.innerHTML=`<div class="empty">${esc(e.message)}</div>`;}}
  async function loadTrash(){const host=$('p2TrashList');host.innerHTML='<div class="empty">Loading Trash…</div>';try{const d=await jsonp('trash');host.innerHTML=d.items.length?d.items.map(x=>`<div class="phase2-item"><div class="phase2-item-main"><strong>${esc(x.entityType)} · ${esc(x.id)}</strong><small class="muted">Deleted ${esc(x.deletedAt)} · Original location ${esc(x.originalLocation||'—')}</small></div><div class="phase2-actions"><button class="btn small" data-p2-restore="${esc(x.trashId)}">Restore</button>${x.entityType==='record'?`<button class="btn small danger" data-p2-perm-delete="${esc(x.trashId)}" data-delete-linked="false">Delete record only</button><button class="btn small danger" data-p2-perm-delete="${esc(x.trashId)}" data-delete-linked="true">Delete all (+ Drive)</button>`:`<button class="btn small danger" data-p2-perm-delete="${esc(x.trashId)}" data-delete-linked="true">Delete permanently</button>`}</div></div>`).join(''):'<div class="empty">Trash is empty.</div>'; }catch(e){host.innerHTML=`<div class="empty">${esc(e.message)}</div>`;}}
  async function loadTemplates(){try{const d=await jsonp('bootstrap');state.templates=d.templates||[];$('p2TemplateList').innerHTML=state.templates.length?state.templates.map(t=>`<div class="phase2-item"><div class="phase2-item-main"><strong>${esc(t.name)}</strong><small class="muted">${esc(t.description)} · ${esc(t.recordType)} · ${esc(t.status)}</small></div><span class="tag">${(t.schema.fields||[]).length} fields</span></div>`).join(''):'<div class="empty">No templates saved.</div>';}catch(e){$('p2TemplateList').innerHTML=`<div class="empty">${esc(e.message)}</div>`;}}
  async function checkAuth(){const out=$('p2AuthStatus'),login=$('p2GoogleLogin'),api=getApiUrl();if(login&&api)login.href=api+'?action=auth';if(out)out.textContent='Checking…';try{const a=await jsonp('auth');if(out)out.innerHTML=a.authenticated?('Authorized as <b>'+esc(a.email)+'</b>.'):(esc(a.error||'Not authorized.'));const dot=$('connectionDot'),label=$('connectionLabel');if(dot)dot.classList.toggle('on',!!a.authenticated);if(label)label.textContent=a.authenticated?'Authorized':'Access required';if(a.authenticated){const d=await jsonp('bootstrap');state.records=d.records||[];state.domains=d.domains||[];state.templates=d.templates||[];const x=d.stats||{},stats=document.querySelector('.stats');if(stats){let p2Stats=$('p2Stats');if(!p2Stats){p2Stats=document.createElement('div');p2Stats.id='p2Stats';p2Stats.className='stats';p2Stats.style.marginTop='12px';stats.after(p2Stats);}p2Stats.innerHTML=[['Domains',x.totalDomains,'domains'],['Records',x.totalRecords,'knowledge'],['Resources',x.totalResources,'evidence'],['Trash',x.trashItems,'trash']].map(([k,v,target])=>'<button type=\"button\" class=\"stat stat-link\" data-p2-stat-view=\"'+target+'\" aria-label=\"'+esc(k)+' — open view\"><div class=\"label\">'+esc(k)+'</div><div class=\"num\">'+esc(v??'—')+'</div></button>').join('');}const overview=$('overview');if(overview)overview.innerHTML='<div class=\"record-list\"><div class=\"record-row\"><div class=\"record-main\"><strong>Google Sheets connected</strong><small>Backend data loaded at '+esc(d.timestamp)+'</small></div></div><div class=\"record-row\"><div class=\"record-main\"><strong>Google Drive '+esc(x.driveStatus||'not checked')+'</strong><small>Drive access is checked only when the backend has a stored root folder</small></div></div></div>';if(label)label.textContent='Authorized · Sheets available · Drive '+(x.driveStatus||'not checked');}}catch(e){if(out)out.textContent=e.message;}}  async function loadResources(){const host=$('evidenceList');if(!host)return;host.innerHTML='<div class=\"empty\">Loading Drive resources…</div>';try{const d=await jsonp('resources'),kind=$('p2ResourceTypeFilter')?.value||'';state.resources=d.resources||[];const rows=state.resources.filter(r=>!kind||r.resourceType===kind);host.innerHTML=rows.length?rows.map(r=>{const id=String(r.id||''),name=r.name||r.driveFileId||'Unnamed resource',isLinked=r.attachmentType==='linked_drive',typeBadge=isLinked?'Linked Drive File':'Uploaded Attachment',openLabel=isLinked?'Open in Drive':'Open',actions=r.available===false?'<button class=\"btn small\" type=\"button\" disabled>Unavailable</button>':'<a class=\"btn small\" href=\"'+esc(safeHref(r.url))+'\" target=\"_blank\" rel=\"noopener\">'+openLabel+'</a>';const manageable=id&&r.metadataStatus==='indexed';const actionBtns=isLinked?'<button class=\"btn small phase2-danger\" data-p2-unlink-drive=\"'+esc(id)+'\" data-file-id=\"'+esc(r.driveFileId||'')+'\" data-record-id=\"'+esc(r.recordId||'')+'\">Unlink</button>':'<button class=\"btn small\" data-p2-edit-resource=\"'+esc(id)+'\">Edit metadata</button><button class=\"btn small phase2-danger\" data-p2-trash-resource=\"'+esc(id)+'\">Move to Trash</button>';return '<div class=\"phase2-item resource-item\"><div class=\"phase2-item-main\"><strong>'+esc(name)+' <span class=\"tag\" style=\"margin-left:6px\">'+typeBadge+'</span></strong><small class=\"muted\">'+esc(r.resourceType||'Evidence')+' · '+esc(r.mimeType||'Unknown type')+' · '+Math.max(1,Math.ceil((r.size||0)/1024))+' KiB · '+esc(r.recordTitle||r.recordId||'Unlinked')+(r.description?' · '+esc(r.description):'')+'</small><div class=\"phase2-status\">'+esc(typeBadge)+' · '+esc(r.metadataStatus||'indexed')+(r.folderName?' · '+esc(r.folderName):'')+(r.available===false?' · Drive file unavailable':'')+'</div></div><div class=\"phase2-actions\">'+actions+(manageable?actionBtns:'')+'</div></div>';}).join(''):'<div class=\"empty\">No resources in this type. Files in Drive folders and legacy Evidence entries are included when accessible.</div>';}catch(e){host.innerHTML='<div class=\"empty\">'+esc(e.message)+'</div>';}}  async function handleResourceClick(e){const unlink=e.target.closest('[data-p2-unlink-drive]');if(unlink){if(!confirm('Unlink this Google Drive file from SHAMIKH LABS? The original file in Google Drive will NOT be deleted or moved.'))return;unlink.disabled=true;try{const r=await post('unlinkDriveFile',{resourceId:unlink.dataset.p2UnlinkDrive,driveFileId:unlink.dataset.fileId||'',recordId:unlink.dataset.recordId||''});if(!r||r.ok!==true)throw Error(r?.error||'Could not unlink file.');toast('File unlinked. Original Google Drive file is preserved.','success');loadResources();}catch(x){toast(x.message,'error');unlink.disabled=false;}return;}const edit=e.target.closest('[data-p2-edit-resource]');if(edit){const id=edit.dataset.p2EditResource;try{const d=await jsonp('resources'),r=d.resources.find(x=>x.id===id);if(!r)return;const displayName=prompt('Display name',r.name);if(displayName===null)return;const description=prompt('Description',r.description||'');if(description===null)return;const category=prompt('Category (classification is independent of extension)',r.category||'General File');if(category===null)return;await post('updateResource',{resource:{id:id,displayName:displayName,description:description,category:category}});toast('Resource metadata updated.','success');loadResources();}catch(x){toast(x.message,'error');}return;}const remove=e.target.closest('[data-p2-trash-resource]');if(remove){if(!confirm('Move this resource to Trash? The Drive file will remain recoverable.'))return;try{await post('deleteToTrash',{entityType:'resource',id:remove.dataset.p2TrashResource});toast('Resource moved to Trash.','success');loadResources();}catch(x){toast(x.message,'error');}}}
  function templateTitleFields_(template){return(template?.schema?.fields||[]).filter(f=>['title','problem_title'].includes(String(f.key||'').trim().toLowerCase()));}
function setTemplateRecordMode_(template,host){
  const titleInput=$('fTitle'),titleWrap=titleInput?.closest('.form-field'),titleLabel=titleWrap?.querySelector('label');
  if(!host.dataset.defaultTitleLabel)host.dataset.defaultTitleLabel=titleLabel?.textContent||'Title *';
  if(host.dataset.defaultTitlePlaceholder===undefined)host.dataset.defaultTitlePlaceholder=titleInput?.placeholder||'';
  const titleFields=templateTitleFields_(template);
  host.dataset.titleFieldKeys=JSON.stringify(titleFields.map(f=>String(f.key||'').trim()));
  const mapped=titleFields.find(f=>String(f.key||'').trim().toLowerCase()==='problem_title')||titleFields[0];
  if(titleLabel)titleLabel.textContent=mapped?String(mapped.label||'Title')+' *':host.dataset.defaultTitleLabel;
  if(titleInput){titleInput.required=true;titleInput.placeholder=mapped?'Enter '+String(mapped.label||'').toLowerCase():host.dataset.defaultTitlePlaceholder;}
  ['fSummary','fTheory','fProcedure','fResult','fLessons','fProficiency','fCode','fCodeLanguage'].forEach(id=>{const field=$(id),wrap=field?.closest('.form-field');if(wrap)wrap.hidden=!!template;});
}
function renderTemplateFields(template,content={}){
  const host=$('p2DynamicFields');if(!host)return;
  host.dataset.activeTemplateId=template?String(template.id||''):'';
  setTemplateRecordMode_(template,host);
  host.replaceChildren();if(!template)return;
  const titleKeys=new Set(templateTitleFields_(template).map(f=>String(f.key||'').trim().toLowerCase()));
  (template.schema?.fields||[]).forEach(f=>{
    const key=String(f.key||'').trim();if(titleKeys.has(key.toLowerCase()))return;
    const wrap=document.createElement('div');wrap.className='form-field full';
    const label=document.createElement('label');label.textContent=String(f.label||key)+(f.required?' *':'');
    let input;
    if(f.type==='textarea'||f.type==='code'){input=document.createElement('textarea');if(f.type==='code')input.className='code-block';input.value=content[key]||'';}
    else if(f.type==='select'){input=document.createElement('select');(f.options||[]).forEach(opt=>{const o=document.createElement('option');o.value=String(opt);o.textContent=String(opt);input.appendChild(o);});input.value=content[key]||'';}
    else if(f.type==='boolean'){input=document.createElement('input');input.type='checkbox';input.checked=content[key]===true;input.style.width='auto';}
    else{input=document.createElement('input');input.type=f.type==='number'?'number':(f.type==='date'?'date':'text');input.value=content[key]??'';}
    input.dataset.p2Field=key;if(f.required)input.required=true;label.htmlFor='p2field_'+key;input.id='p2field_'+key;wrap.append(label,input);host.appendChild(wrap);
  });
}
function collectTemplateContent(){
  const select=$('p2TemplateSelect'),host=$('p2DynamicFields');
  if(!select?.value||!host||host.dataset.activeTemplateId!==select.value)return{};
  const content=Object.fromEntries([...host.querySelectorAll('[data-p2-field]')].map(x=>[x.dataset.p2Field,x.type==='checkbox'?x.checked:x.value]));
  const title=String($('fTitle')?.value||'').trim();
  JSON.parse(host.dataset.titleFieldKeys||'[]').forEach(key=>{content[key]=title;});
  return content;
}
  function installTemplateFields(){
    const form=$('recordForm'),grid=form?.querySelector('.form-grid');
    if(!grid||$('p2TemplateSelect'))return;
    const templateWrap=document.createElement('div');
    templateWrap.className='form-field full';
    templateWrap.innerHTML='<label for="p2TemplateSelect">Template</label><select id="p2TemplateSelect"><option value="">No template</option></select>';
    const keywordsWrap=document.createElement('div');
    keywordsWrap.className='form-field full';
    keywordsWrap.innerHTML='<label for="p2Keywords">Keywords (comma separated)</label><input id="p2Keywords" placeholder="Separate searchable terms with commas">';
    const fields=document.createElement('div');
    fields.id='p2DynamicFields';
    fields.className='form-field full form-grid';
    fields.dataset.activeTemplateId='';
    const statusWrap=$('fStatus')?.closest('.form-field');if(statusWrap)statusWrap.after(templateWrap,keywordsWrap,fields);else grid.append(templateWrap,keywordsWrap,fields);
    let userPickedTemplate=false;
    let templateDrafts={};
    const selectEl=$('p2TemplateSelect');
    window.shamikhP2TemplateContent=collectTemplateContent;
    function captureTemplateDraft(){
      const host=$('p2DynamicFields'),id=String(host?.dataset.activeTemplateId||'');
      if(!id||!host)return;
      templateDrafts[id]=Object.fromEntries([...host.querySelectorAll('[data-p2-field]')].map(x=>[x.dataset.p2Field,x.type==='checkbox'?x.checked:x.value]));
    }
    selectEl.addEventListener('click',ev=>ev.stopPropagation());
    selectEl.addEventListener('change',ev=>{
      ev.stopPropagation();
      captureTemplateDraft();
      userPickedTemplate=true;
      const val=selectEl.value;
      const list=window.__shamikhP2Templates||state.templates||[];
      const tpl=val?list.find(t=>t.id===val):null;
      renderTemplateFields(tpl,val?(templateDrafts[val]||{}):{});
    });
    window.shamikhP2TemplateReset=function(record){
      userPickedTemplate=false;
      templateDrafts={};
      const isEdit=!!(record&&record.id);
      const list=window.__shamikhP2Templates||state.templates||[];
      selectEl.innerHTML='<option value="">No template</option>'+list.filter(t=>t.status==='active'||(isEdit&&t.id===record.templateId)).map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
      const targetId=isEdit?(record.templateId||''):'';
      selectEl.value=targetId;
      $('p2Keywords').value=isEdit?(record.keywords||[]).join(', '):'';
      const tpl=targetId?list.find(t=>t.id===targetId):null;
      renderTemplateFields(tpl,isEdit?(record.content||{}):{});
    };
    const modal=$('recordModal');
    let wasOpen=modal.classList.contains('open');
    new MutationObserver(async()=>{
      const isOpen=modal.classList.contains('open');
      if(!isOpen){wasOpen=false;return;}
      if(wasOpen)return;
      wasOpen=true;
      const currentRecordId=$('recordId').value||'';
      if(!currentRecordId&&!userPickedTemplate){
        selectEl.value='';
        $('p2Keywords').value='';
        renderTemplateFields(null,{});
      }
      try{
        const d=await jsonp('bootstrap');
        state.templates=d.templates||[];
        state.records=d.records||[];
        window.__shamikhP2Templates=state.templates;
        if(!modal.classList.contains('open'))return;
        const activeRecordId=$('recordId').value||'';
        const record=activeRecordId?state.records.find(r=>r.id===activeRecordId):null;
        const priorUserValue=userPickedTemplate?selectEl.value:'';
        selectEl.innerHTML='<option value="">No template</option>'+state.templates.filter(t=>t.status==='active'||(record&&t.id===record.templateId)).map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
        const chosenId=userPickedTemplate?priorUserValue:(record?(record.templateId||''):'');
        selectEl.value=chosenId;
        if(record&&!userPickedTemplate)$('p2Keywords').value=(record.keywords||[]).join(', ');
        if(!userPickedTemplate){
          const tpl=chosenId?state.templates.find(t=>t.id===chosenId):null;
          renderTemplateFields(tpl,record?(record.content||{}):{});
        }
      }catch(e){toast(e.message,'error');}
    }).observe(modal,{attributes:true,attributeFilter:['class']});
  }
  function formReset(){ $('p2DomainForm').reset();$('p2DomainId').value='';}
  async function handleClick(e){const nav=e.target.closest('[data-p2-view]');if(nav){setView(nav.dataset.p2View);return;}const metric=e.target.closest('[data-p2-stat-view]');if(metric){setView(metric.dataset.p2StatView);return;}const ed=e.target.closest('[data-p2-edit-domain]');if(ed){const d=state.domains.find(x=>x.id===ed.dataset.p2EditDomain);if(d){$('p2DomainId').value=d.id;$('p2DomainName').value=d.name;$('p2DomainDescription').value=d.description||'';window.scrollTo({top:0,behavior:'smooth'});}return;}const status=e.target.closest('[data-p2-domain-status]');if(status){if(status.dataset.p2DomainStatus==='archived'&&!confirm('Archive this domain? Its records and files will remain.'))return;try{await post(status.dataset.p2DomainStatus==='archived'?'archiveDomain':'restoreDomain',{id:status.dataset.id});toast('Domain status updated.','success');await loadDomains();}catch(x){toast(x.message,'error');}return;}const browse=e.target.closest('[data-p2-browse-domain]');if(browse){state.query='';state.type='record';state.domainId=browse.dataset.p2BrowseDomain;state.page=1;setView('search');$('p2Query').value='';await loadSearch();return;}const restore=e.target.closest('[data-p2-restore]');if(restore){const button=restore;button.disabled=true;try{const result=await post('restoreFromTrash',{trashId:button.dataset.p2Restore});if(!result||result.ok!==true)throw Error(result?.error||'Item was not restored.');toast('Item restored. It is back in its active list.','success');window.location.reload();}catch(x){toast(x.message,'error');button.disabled=false;}return;}const permDel=e.target.closest('[data-p2-perm-delete]');if(permDel){const delLinked=permDel.dataset.deleteLinked==='true';const msg=delLinked?'Permanently delete this item AND move all linked Google Drive files/folders to Drive Trash?':'Permanently delete this record only (keeping linked resource files in Drive)?';if(!confirm(msg))return;permDel.disabled=true;try{const result=await post('permanentDelete',{trashId:permDel.dataset.p2PermDelete,deleteLinked:delLinked});if(!result||result.ok!==true)throw Error(result?.error||'Permanent delete failed.');toast('Permanently deleted ('+(result.trashedDriveCount||0)+' Drive item(s) trashed).','success');await loadTrash();}catch(x){toast(x.message,'error');permDel.disabled=false;}return;}if(e.target.closest('#p2CheckAuth'))checkAuth();}
  async function init(){addStyle();injectViews();document.addEventListener('click',handleClick);document.addEventListener('click',handleResourceClick);document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v&&v.dataset.view==='evidence')setTimeout(loadResources,50);});$('p2DomainForm').addEventListener('submit',async e=>{e.preventDefault();try{const d=await post('saveDomain',{domain:{id:$('p2DomainId').value,name:$('p2DomainName').value.trim(),description:$('p2DomainDescription').value.trim()}});toast(`Saved domain ${d.domain?.name||''}.`,'success');formReset();await loadDomains();}catch(x){toast(x.message,'error');}});$('p2DomainClear').onclick=formReset;$('p2SearchForm').addEventListener('submit',e=>{e.preventDefault();state.query=$('p2Query').value.trim();state.type=$('p2Type').value;state.page=1;loadSearch();});$('p2Previous').onclick=()=>{if(state.page>1){state.page--;loadSearch();}};$('p2Next').onclick=()=>{state.page++;loadSearch();};$('p2TrashRefresh').onclick=loadTrash;$('p2TemplateForm').addEventListener('submit',async e=>{e.preventDefault();try{const schema=JSON.parse($('p2TemplateSchema').value);const r=await post('saveTemplate',{template:{name:$('p2TemplateName').value.trim(),description:$('p2TemplateDescription').value.trim(),schema}});toast(`Saved template ${r.template.name||''}.`,'success');$('p2TemplateForm').reset();$('p2TemplateSchema').value='{"fields":[]}';await loadTemplates();}catch(x){toast(x instanceof SyntaxError?'Template schema must be valid JSON.':x.message,'error');}});const login=$('p2GoogleLogin');if(login){login.addEventListener('click',()=>{const api=getApiUrl();if(api)login.href=api+'?action=auth';});} $('p2CheckAuth').onclick=checkAuth;const global=$('globalSearch');if(global){global.addEventListener('keydown',e=>{if(e.key==='Enter'){state.query=global.value.trim();state.type='';state.page=1;setView('search');$('p2Query').value=state.query;loadSearch();}});}installRecordActions();installMultiUpload();installTemplateFields();$("closeDetail").addEventListener('click',()=>document.querySelector('[data-p2-record-trash]')?.remove());$("detailEdit").addEventListener('click',()=>document.querySelector('[data-p2-record-trash]')?.remove());$("detailEvidence").addEventListener('click',()=>document.querySelector('[data-p2-record-trash]')?.remove());await checkAuth();}
  function installRecordActions(){const detail=$('detailContent'),trash=$('detailTrash');if(!detail||!trash)return;trash.onclick=async()=>{const id=trash.dataset.recordId;if(!id||trash.disabled)return;if(!confirm('Move this record to Trash? It can be restored. Its files and relationships will be retained.'))return;trash.disabled=true;try{const result=await post('deleteToTrash',{entityType:'record',id:id});if(!result||result.ok!==true)throw Error(result?.error||'The record was not moved to Trash.');$('detailModal').classList.remove('open');trash.hidden=true;toast('Record moved to Trash.','success');window.location.reload();}catch(e){toast(e.message,'error');trash.disabled=false;}};
  window.shamikhP2RecordOpened=async function(id,record){trash.hidden=false;trash.disabled=false;trash.dataset.recordId=id;detail.querySelector('.p2-relation')?.remove();const section=document.createElement('section');section.className='detail-section p2-relation';section.innerHTML='<h4>Related knowledge records</h4><div id=\"p2RelatedList\" class=\"phase2-list\"><div class=\"empty\">Loading relationships…</div></div><div class=\"form-grid relation-editor\"><div class=\"form-field full\"><label for=\"p2RelationTarget\">Link to a knowledge record</label><select id=\"p2RelationTarget\"><option value=\"\">Choose a record</option></select></div><div class=\"form-field\"><button class=\"btn\" type=\"button\" id=\"p2CreateRelation\">Create link</button></div></div>';detail.appendChild(section);
    if(!state.records.length){try{const d=await jsonp('bootstrap');state.records=d.records||[];}catch(_){}}
    const select=$('p2RelationTarget'),isSkill=String(record?.type||'').toLowerCase()==='skill',targets=state.records.filter(r=>r.id!==id&&(!isSkill||String(r.type).toLowerCase()==='knowledge'));select.innerHTML='<option value=\"\">Choose a record</option>'+targets.map(r=>'<option value=\"'+esc(r.id)+'\">'+esc(r.title)+' · '+esc(r.id)+'</option>').join('');
    async function refresh(){const list=$('p2RelatedList');try{const d=await jsonp('relationships',{recordId:id}),rows=d.relationships||[];list.innerHTML=rows.length?rows.map(rel=>{const other=rel.sourceRecordId===id?rel.target:rel.source;return '<div class=\"phase2-item\"><div class=\"phase2-item-main\"><strong>'+esc(other?.title||other?.id||'Related record')+'</strong><small class=\"muted\">'+esc(other?.type||'record')+' · '+esc(other?.id||'')+' · '+esc(rel.type)+'</small></div><button class=\"btn small phase2-danger\" type=\"button\" data-unlink-id=\"'+esc(rel.relationshipId)+'\">Remove link</button></div>';}).join(''):'<div class=\"empty\">No linked records.</div>';list.querySelectorAll('[data-unlink-id]').forEach(btn=>btn.onclick=async()=>{if(!confirm('Remove this relationship only? The linked record or skill will remain.'))return;btn.disabled=true;try{const r=await post('deleteRelationship',{relationshipId:btn.dataset.unlinkId});if(!r||r.ok!==true)throw Error(r?.error||'Relationship could not be removed.');toast('Relationship removed. The linked record remains.','success');await refresh();}catch(e){toast(e.message,'error');btn.disabled=false;}});}catch(e){list.innerHTML='<div class=\"empty\">'+esc(e.message)+'</div>';}}
    $('p2CreateRelation').onclick=async()=>{if(!select.value)return toast('Choose a knowledge record first.','error');const relationType=isSkill?'Skill applies to':'Related to';try{const r=await post('saveRelationship',{relationship:{sourceRecordId:id,targetRecordId:select.value,type:relationType,directional:isSkill}});toast(r.duplicate?'This relationship already exists.':'Relationship saved.','success');await refresh();}catch(e){toast(e.message,'error');}};await refresh();};
  }  function installMultiUpload(){const input=$('evidenceFile'),form=$('uploadForm'),button=$('uploadEvidenceBtn');if(!input||!form||!button)return;input.multiple=true;input.accept='';button.onclick=()=>{form.reset();const type=$('p2ResourceType');if(type)type.value='Evidence';$('uploadModal').classList.add('open');};const detailButton=$('detailEvidence');if(detailButton)detailButton.onclick=()=>{button.click();const id=document.querySelector('#detailContent .tag:nth-child(3)')?.textContent||'';setTimeout(()=>{const s=$('evidenceRecord');if(s)s.value=id;},0);};
  if(!$('p2ResourceType')){const grid=form.querySelector('.form-grid'),wrap=document.createElement('div');wrap.className='form-field full';wrap.innerHTML='<label for=\"p2ResourceType\">Resource type</label><select id=\"p2ResourceType\"><option>Evidence</option><option>Code</option><option>Documentation</option><option>References</option></select>';grid?.appendChild(wrap);const progress=document.createElement('div');progress.className='form-field full';progress.innerHTML='<div id=\"p2UploadStatus\" class=\"phase2-status\" aria-live=\"polite\">Files remain private in Drive.</div><div class=\"phase2-progress\"><span id=\"p2UploadBar\"></span></div>';grid?.appendChild(progress);}
  let uploading=false;window.shamikhP2UploadSubmit=async function(e){e.preventDefault();if(uploading)return;const files=[...input.files];if(!files.length)return toast('Choose one or more files.','error');if(files.length>10)return toast('Choose no more than 10 files per batch.','error');const total=files.reduce((n,f)=>n+f.size,0);if(files.some(f=>f.size>5*1024*1024)||total>20*1024*1024)return toast('Each file must be 5 MiB or less and the batch 20 MiB or less.','error');const submit=$('uploadSubmit'),status=$('p2UploadStatus'),kind=$('p2ResourceType').value;uploading=true;form.dataset.submitting='true';submit.disabled=true;status.textContent='Reading '+files.length+' file(s)…';try{const encoded=[];for(let i=0;i<files.length;i++){const f=files[i],base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Could not read '+f.name));reader.readAsDataURL(f);});encoded.push({name:f.name,displayName:f.name,mimeType:f.type||'application/octet-stream',size:f.size,base64:base64,resourceType:kind});status.textContent='Preparing '+(i+1)+' of '+files.length+'…';const bar=$('p2UploadBar');if(bar)bar.style.width=Math.round((i+1)/files.length*100)+'%';}const result=await post('uploadResources',{files:encoded,recordId:$('evidenceRecord').value,description:$('evidenceDescription').value.trim(),category:kind,resourceType:kind});if(result.partial)toast(result.uploaded+' file(s) uploaded; '+result.failed+' failed. Review the list before retrying.','error');else if(result.duplicates)toast(result.uploaded+' new file(s); '+result.duplicates+' already existed.','success');else toast(result.uploaded+' file(s) uploaded privately.','success');$('uploadModal').classList.remove('open');await loadResources();}catch(x){status.textContent=x.message;toast(x.message,'error');}finally{uploading=false;delete form.dataset.submitting;submit.disabled=false;}}
  }  
  function loadExternalScript(src){return new Promise((resolve,reject)=>{if(document.querySelector('script[src="'+src+'"]'))return resolve();const s=document.createElement('script');s.src=src;s.async=true;s.defer=true;s.onload=resolve;s.onerror=()=>reject(Error('Failed to load Google script: '+src));document.head.appendChild(s);});}
  async function openDrivePicker(defaultRecordId=''){
    let cfg=window.SHAMIKH_PICKER_CONFIG||null;
    if(!cfg){
      try{cfg=await jsonp('pickerconfig');}
      catch(e){toast('Could not load Drive Picker settings: '+e.message,'error');return;}
    }
    if(!cfg||!cfg.configured){
      const missing=(cfg&&cfg.missing&&cfg.missing.length)?cfg.missing.join(', '):'PICKER_API_KEY, PICKER_CLIENT_ID, PICKER_APP_ID';
      alert('Google Drive Picker is not configured yet.\n\nAdd these Script Properties in Google Apps Script:\n'+missing+'\n\nOAuth Scope: https://www.googleapis.com/auth/drive.file');
      return;
    }
    try{
      toast('Loading Google Drive Picker…');
      await Promise.all([
        loadExternalScript('https://apis.google.com/js/api.js'),
        loadExternalScript('https://accounts.google.com/gsi/client')
      ]);
      await new Promise((resolve,reject)=>gapi.load('picker',{callback:resolve,onerror:()=>reject(Error('Google Picker API failed to load.'))}));
      const tokenClient=google.accounts.oauth2.initTokenClient({
        client_id:cfg.clientId,
        scope:'https://www.googleapis.com/auth/drive.file',
        callback:async(resp)=>{
          if(resp.error){toast('Google authorization failed: '+resp.error,'error');return;}
          const view=new google.picker.DocsView(google.picker.ViewId.DOCS)
            .setIncludeFolders(true)
            .setSelectFolderEnabled(false);
          const picker=new google.picker.PickerBuilder()
            .setAppId(cfg.appId)
            .setOAuthToken(resp.access_token)
            .setDeveloperKey(cfg.apiKey)
            .addView(view)
            .setOrigin(window.location.origin)
            .setTitle('Select an existing Google Drive file to link')
            .setCallback(async(data)=>{
              if(data.action!==google.picker.Action.PICKED)return;
              const doc=(data.docs||[])[0];
              if(!doc||!doc.id)return;
              const kind=$('p2ResourceType')?.value||'Evidence';
              const recId=defaultRecordId||$('evidenceRecord')?.value||'';
              try{
                const res=await post('linkDriveFile',{
                  driveFileId:doc.id,
                  recordId:recId,
                  displayName:doc.name||'',
                  resourceType:kind,
                  category:kind,
                  description:'Linked via Google Drive Picker'
                });
                if(res&&res.duplicate)toast('This Google Drive file is already linked to the selected record.','success');
                else toast('Google Drive file linked (no copy created).','success');
                await loadResources();
              }catch(err){toast(err.message,'error');}
            })
            .build();
          picker.setVisible(true);
        }
      });
      tokenClient.requestAccessToken({prompt:''});
    }catch(e){toast(e.message,'error');}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

