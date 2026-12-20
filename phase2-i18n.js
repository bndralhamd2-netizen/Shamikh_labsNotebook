(function (root) {
  'use strict';
  var ar = {
    'SHAMIKH LABS — Knowledge & Engineering Workspace':'مختبرات شميخ — مساحة المعرفة والهندسة',
    'SHAMIKH LABS':'مختبرات شميخ','SHAMIKH LABS · KNOWLEDGE ENGINEERING WORKSPACE · v5.0':'مختبرات شميخ · مساحة هندسة المعرفة · v5.0',
    'KNOWLEDGE ENGINEERING WORKSPACE':'مساحة هندسة المعرفة','KNOWLEDGE ENGINEERING':'هندسة المعرفة','WORKSPACE':'مساحة العمل',
    'PERSONAL ENGINEERING WORKSPACE':'مساحة العمل الهندسية الشخصية',
    'Dashboard':'لوحة المعلومات','Knowledge Base':'قاعدة المعرفة','Skills':'المهارات','Experiments':'التجارب',
    'Evidence Library':'مكتبة الأدلة','Activity Log':'سجل النشاط','Reports':'التقارير','Settings':'الإعدادات',
    'Not connected':'غير متصل','Home':'الرئيسية','Domains':'المجالات','Search':'بحث','Trash':'المهملات',
    'Templates':'القوالب','Resources':'الموارد','Workspace':'مساحة العمل','LIVE DATA':'بيانات مباشرة',
    'SYSTEM':'النظام','WELCOME BACK':'مرحباً بعودتك','Build knowledge. Engineer understanding.':'ابنِ المعرفة وطوّر الفهم.',
    'A structured workspace for technical knowledge, practical skills, experiments and verifiable evidence — all in one place.':'مساحة منظمة للمعرفة التقنية والمهارات العملية والتجارب والأدلة القابلة للتحقق، في مكان واحد.',
    'Knowledge Records':'سجلات المعرفة','Skills Tracked':'المهارات المتابعة','Experiments':'التجارب','Evidence Files':'ملفات الأدلة',
    'Recently updated':'آخر التحديثات','View all →':'عرض الكل ←','Workspace overview':'نظرة عامة على مساحة العمل',
    'Connect your workspace.':'اربط مساحة العمل.','Connect workspace':'ربط مساحة العمل','All categories':'كل المجالات','All statuses':'كل الحالات',
    'Draft':'مسودة','In Progress':'قيد التنفيذ','Completed':'مكتمل','Archived':'مؤرشف','Learning':'التعلم','Practicing':'التدرب',
    'Competent':'متمكن','Mastered':'متقن','Skills Development':'تطوير المهارات','Experiments & Labs':'التجارب والمختبرات','Planned':'مخطط','Blocked':'متعذر','Concepts, notes, guides and technical references.':'مفاهيم وملاحظات وأدلة ومراجع تقنية.',
    'Track skills, practice, proficiency and next steps.':'تابع المهارات والتدريب ومستوى الإتقان والخطوات التالية.',
    'Objective, environment, procedure, result and lessons learned.':'الهدف والبيئة والإجراءات والنتائج والدروس المستفادة.',
    'Screenshots, documents, exports and supporting files in Drive.':'لقطات الشاشة والمستندات والملفات المساندة في Drive.',
    'Chronological workspace operations.':'عمليات مساحة العمل مرتبة زمنياً.','Snapshot of knowledge and practical progress.':'ملخص المعرفة والتقدم العملي.',
    '＋ New record':'＋ سجل جديد','＋ Add knowledge':'＋ إضافة معرفة','＋ Add skill':'＋ إضافة مهارة','＋ New experiment':'＋ تجربة جديدة',
    '＋ Upload evidence':'＋ رفع دليل','View all →':'عرض الكل ←','↻ Refresh':'↻ تحديث','Generate report':'إنشاء تقرير',
    'Generate a report to view workspace statistics.':'أنشئ تقريراً لعرض إحصاءات مساحة العمل.',
    'Download HTML report':'تنزيل تقرير HTML','Print / Save PDF':'طباعة / حفظ PDF','Save to Google Drive':'حفظ في Google Drive',
    'Backend connection':'اتصال الواجهة الخلفية','Google Apps Script web app.':'تطبيق ويب Google Apps Script.',
    'GOOGLE APPS SCRIPT':'Google Apps Script','Google Apps Script web app.':'تطبيق ويب Google Apps Script.','Google account authorization':'تفويض حساب Google',
    'All data and mutation endpoints require the configured Google account. The Apps Script deployment must execute as the accessing user. Configure the allowed account in Script Properties via the owner-run setup function; this app does not store passwords or create a separate password session.':'تتطلب البيانات وواجهات التعديل حساب Google المهيأ. يجب تشغيل Apps Script بهوية المستخدم الذي يصل إلى التطبيق. اضبط الحساب المسموح به في خصائص النص البرمجي عبر دالة الإعداد التي يشغلها المالك. لا يخزن التطبيق كلمات المرور ولا ينشئ جلسة كلمة مرور منفصلة.',
    'Apps Script Web App URL':'عنوان تطبيق Apps Script','Disconnect':'قطع الاتصال','Save & connect':'حفظ واتصال',
    'Storage architecture':'بنية التخزين','Google Sheets stores metadata and indexes. Drive stores private resources and generated Markdown documentation. Legacy Google Docs are retained during migration.':'تخزن Google Sheets البيانات الوصفية والفهارس. ويخزن Drive الموارد الخاصة وملفات Markdown المنشأة. تُحفظ مستندات Google القديمة أثناء الترحيل.',
    'New record':'سجل جديد','New knowledge':'معرفة جديدة','New skill':'مهارة جديدة','New experiment':'تجربة جديدة','Edit record':'تعديل السجل',
    'Title *':'العنوان *','Title':'العنوان','Category / Domain':'الفئة / المجال','Status':'الحالة','Short summary':'ملخص قصير',
    'Theory / Explanation':'النظرية / الشرح','Practical procedure / Commands':'الإجراءات العملية / الأوامر',
    'Actual result / Outcome':'النتيجة الفعلية / المخرجات','Problems / Lessons learned':'المشكلات / الدروس المستفادة',
    'Proficiency (skills only)':'مستوى الإتقان (للمهارات فقط)','Not applicable':'لا ينطبق','Beginner':'مبتدئ','Basic':'أساسي',
    'Intermediate':'متوسط','Advanced':'متقدم','Expert':'خبير','Tags (comma separated)':'الوسوم (مفصولة بفواصل)',
    'Code / Configuration (optional)':'الشيفرة / الإعداد (اختياري)','Code language':'لغة الشيفرة',
    'Plain text / Not specified':'نص عادي / غير محدد','Documentation language':'لغة التوثيق',
    'Auto detect (Arabic / English)':'كشف تلقائي (العربية / الإنجليزية)','Arabic':'العربية','English':'الإنجليزية','Mixed':'مختلط','Other':'أخرى',
    'Cancel':'إلغاء','Save record & document':'حفظ السجل والمستند','Record details':'تفاصيل السجل','Move to Trash':'نقل إلى المهملات',
    'Edit':'تعديل','Attach evidence':'إرفاق دليل','Upload evidence':'رفع دليل','File *':'ملف *',
    'Link to record (optional)':'ربط بسجل (اختياري)','No linked record':'لا يوجد سجل مرتبط','Description':'الوصف','Upload file':'رفع ملف',
    'Search workspace...':'ابحث في مساحة العمل...','Search knowledge...':'ابحث في المعرفة...','Search skills...':'ابحث في المهارات...',
    'Search experiments...':'ابحث في التجارب...','Search files...':'ابحث في الملفات...','Give this record a clear title':'أدخل عنواناً واضحاً لهذا السجل',
    'What is this record about?':'ما موضوع هذا السجل؟','Explain the concept or background...':'اشرح المفهوم أو الخلفية...',
    'Steps, commands, configuration or implementation...':'الخطوات أو الأوامر أو الإعداد أو التنفيذ...',
    'What actually happened? Include verified outcomes only...':'ما الذي حدث فعلياً؟ أدرج النتائج المتحقق منها فقط...',
    'Limitations, errors, observations and lessons...':'القيود والأخطاء والملاحظات والدروس...',
    'SNMP, Cisco, Linux':'SNMP، Cisco، Linux','Paste source code, CLI commands or configuration here...':'ألصق الشيفرة المصدرية أو أوامر CLI أو الإعداد هنا...',
    'Domains':'المجالات','Stable domain IDs keep record and Drive references intact when names change.':'تحافظ معرّفات المجال الثابتة على روابط السجلات وDrive عند تغيير الأسماء.',
    'Name *':'الاسم *','Clear':'مسح','Save domain':'حفظ المجال','No description':'لا يوجد وصف',
    'No domains found. Create a domain to begin.':'لم يتم العثور على مجالات. أنشئ مجالاً للبدء.',
    'Search contents':'بحث في المحتوى','Unified search':'بحث موحد',
    'Search uses the Sheets metadata index. Full-text document/OCR search is not enabled.':'يستخدم البحث فهرس البيانات الوصفية في Sheets. البحث الكامل داخل المستندات أو OCR غير مفعّل.',
    'Titles, IDs, summaries, tags or keywords':'العناوين أو المعرّفات أو الملخصات أو الوسوم أو الكلمات المفتاحية',
    'All indexed types':'كل الأنواع المفهرسة','Records':'السجلات','Previous':'السابق','Next':'التالي',
    'Searching indexed metadata…':'جارٍ البحث في البيانات الوصفية المفهرسة…','No indexed results. Run the one-time initializeShamikhLabs setup in Apps Script to initialize schema and build the index.':'لا توجد نتائج مفهرسة. شغّل إعداد initializeShamikhLabs مرة واحدة في Apps Script لتهيئة البنية وبناء الفهرس.',
    'Trash':'المهملات','Restore items here. Permanent removal is intentionally not exposed until relationship and shared-file impact review is complete.':'استعد العناصر من هنا. لا تتوفر الإزالة النهائية قبل مراجعة أثرها على العلاقات والملفات المشتركة.',
    'Refresh':'تحديث','Loading Trash…':'جارٍ تحميل المهملات…','Trash is empty.':'المهملات فارغة.',
    'Restore':'استعادة','Delete record only':'حذف السجل فقط','Delete all (+ Drive)':'حذف الكل (+ Drive)','Delete permanently':'حذف نهائياً',
    'Record templates':'قوالب السجلات','Define typed fields in JSON. Supported types: text, textarea, number, date, url, boolean, select, code.':'عرّف حقولاً بأنواع JSON. الأنواع المدعومة: text وtextarea وnumber وdate وurl وboolean وselect وcode.',
    'Schema JSON':'مخطط JSON','Save template':'حفظ القالب','No templates saved.':'لا توجد قوالب محفوظة.',
    'Template':'القالب','Keywords (comma separated)':'الكلمات المفتاحية (مفصولة بفواصل)',
    'Separate searchable terms with commas':'افصل مصطلحات البحث بفواصل','Manage templates':'إدارة القوالب',
    'Upload New File':'رفع ملف جديد','Select Existing Google Drive File':'اختيار ملف موجود من Google Drive',
    'Upload a new file (up to 5 MB) or link an existing file of any size directly from Google Drive without copying or duplicating it.':'ارفع ملفاً جديداً (حتى 5 ميغابايت) أو اربط ملفاً موجوداً بأي حجم من Google Drive دون نسخه أو تكراره.',
    'Filter resources by type':'تصفية الموارد حسب النوع','All resource types':'كل أنواع الموارد',
    'Documentation':'التوثيق','Code':'الشيفرة','Evidence':'الأدلة','References':'المراجع',
    'Loading Drive resources…':'جارٍ تحميل موارد Drive…','No resources in this type. Files in Drive folders and legacy Evidence entries are included when accessible.':'لا توجد موارد من هذا النوع. تظهر ملفات مجلدات Drive وسجلات الأدلة القديمة عند توفر الوصول.',
    'Linked Drive File':'ملف Drive مرتبط','Uploaded Attachment':'مرفق مرفوع','Open in Drive':'فتح في Drive','Open':'فتح',
    'Unavailable':'غير متاح','Edit metadata':'تعديل البيانات الوصفية','Unlink':'إلغاء الربط','Move to Trash':'نقل إلى المهملات',
    'Unnamed resource':'مورد بلا اسم','Unknown type':'نوع غير معروف','Unlinked':'غير مرتبط','KiB':'ك.بايت',
    'Google account access':'الوصول إلى حساب Google','Checking server authorization…':'جارٍ التحقق من تفويض الخادم…',
    'Check access':'التحقق من الوصول','Open Google access check':'فتح فحص الوصول إلى Google','Checking…':'جارٍ التحقق…',
    'Authorized':'مصرح به','Access required':'الوصول مطلوب','Not authorized.':'غير مصرح به.',
    'Authorized · Sheets available · Drive':'مصرح به · Sheets متاحة · Drive',
    'Google Sheets connected':'Google Sheets متصلة','Backend data loaded at':'تم تحميل بيانات الواجهة الخلفية في',
    'Drive access is checked only when the backend has a stored root folder':'يُتحقق من وصول Drive عند وجود مجلد رئيسي محفوظ في الواجهة الخلفية',
    'Domains':'المجالات','Records':'السجلات','Resources':'الموارد','Trash':'المهملات',
    'Move this record to Trash? It can be restored. Its files and relationships will be retained.':'هل تريد نقل هذا السجل إلى المهملات؟ يمكن استعادته، وستبقى ملفاته وعلاقاته محفوظة.',
    'The record was not moved to Trash.':'لم يُنقل السجل إلى المهملات.','Record moved to Trash.':'نُقل السجل إلى المهملات.',
    'Related record':'سجل مرتبط','Remove this relationship only? The linked record or skill will remain.':'هل تريد إزالة هذه العلاقة فقط؟ سيبقى السجل أو المهارة المرتبطة.',
    'Relationship could not be removed.':'تعذر حذف العلاقة.','Relationship removed. The linked record remains.':'أزيلت العلاقة. بقي السجل المرتبط.',
    'Choose a knowledge record first.':'اختر سجل معرفة أولاً.','Skill applies to':'تنطبق المهارة على','Related to':'مرتبط بـ',
    'This relationship already exists.':'هذه العلاقة موجودة بالفعل.','Relationship saved.':'حُفظت العلاقة.',
    'Archive this domain? Its records and files will remain.':'هل تريد أرشفة هذا المجال؟ ستبقى سجلاته وملفاته.',
    'Domain status updated.':'تم تحديث حالة المجال.','Item was not restored.':'لم تتم استعادة العنصر.',
    'Item restored. It is back in its active list.':'تمت استعادة العنصر إلى قائمته النشطة.',
    'Permanently delete this record only (keeping linked resource files in Drive)?':'هل تريد حذف هذا السجل نهائياً مع إبقاء ملفاته المرتبطة في Drive؟',
    'Permanently delete this item AND move all linked Google Drive files/folders to Drive Trash?':'هل تريد حذف هذا العنصر نهائياً ونقل كل ملفات ومجلدات Google Drive المرتبطة إلى المهملات؟',
    'Permanent delete failed.':'تعذر الحذف النهائي.','Permanently deleted (':'تم الحذف نهائياً (',' Drive item(s) trashed).':' عنصر من Drive نُقل إلى المهملات).',
    'Unlink this Google Drive file from SHAMIKH LABS? The original file in Google Drive will NOT be deleted or moved.':'هل تريد إلغاء ربط ملف Google Drive هذا من مختبرات شميخ؟ لن يُحذف الملف الأصلي أو يُنقل.',
    'Could not unlink file.':'تعذر إلغاء ربط الملف.','File unlinked. Original Google Drive file is preserved.':'أُلغي ربط الملف. الملف الأصلي محفوظ.',
    'Display name':'الاسم المعروض','Category (classification is independent of extension)':'الفئة (التصنيف مستقل عن امتداد الملف)',
    'General File':'ملف عام','Resource metadata updated.':'تم تحديث بيانات المورد.','Move this resource to Trash? The Drive file will remain recoverable.':'هل تريد نقل هذا المورد إلى المهملات؟ سيبقى ملف Drive قابلاً للاستعادة.',
    'Resource moved to Trash.':'نُقل المورد إلى المهملات.','Choose one or more files.':'اختر ملفاً واحداً أو أكثر.',
    'Choose no more than 10 files per batch.':'اختر 10 ملفات كحد أقصى لكل دفعة.',
    'Each file must be 5 MiB or less and the batch 20 MiB or less.':'يجب ألا يتجاوز كل ملف 5 ميبي بايت والدفعة 20 ميبي بايت.',
    'Could not read':'تعذرت قراءة','No files were uploaded.':'لم يتم رفع أي ملفات.',
    'Upload failed:':'فشل الرفع:','Operation failed.':'فشلت العملية.',
    'No final operation status was received. Check the workspace before retrying.':'لم يصل تأكيد نهائي للعملية. تحقق من مساحة العمل قبل إعادة المحاولة.',
    'Apps Script URL is not configured.':'لم يتم إعداد عنوان Apps Script.','Apps Script request timed out. Check Google sign-in and deployment access.':'انتهت مهلة طلب Apps Script. تحقق من تسجيل الدخول إلى Google وصلاحية النشر.',
    'Request denied. Sign in with the authorized Google account.':'تم رفض الطلب. سجّل الدخول بحساب Google المصرح به.',
    'Apps Script could not be reached.':'تعذر الوصول إلى Apps Script.','Google Drive Picker is not configured yet.':'لم يتم إعداد Google Drive Picker بعد.',
    'Loading Google Drive Picker…':'جارٍ تحميل Google Drive Picker…','Google Picker API failed to load.':'تعذر تحميل Google Picker API.',
    'Google authorization failed:':'فشل تفويض Google:','Select an existing Google Drive file to link':'اختر ملف Google Drive موجوداً لربطه',
    'This Google Drive file is already linked to the selected record.':'ملف Google Drive هذا مرتبط بالفعل بالسجل المحدد.',
    'Google Drive file linked (no copy created).':'تم ربط ملف Google Drive دون إنشاء نسخة.',
    'Linked via Google Drive Picker':'تم الربط عبر Google Drive Picker',
    'Google Drive Picker is not configured yet. Add these Script Properties in Google Apps Script:':'لم يتم إعداد Google Drive Picker. أضف خصائص النص البرمجي هذه في Google Apps Script:',
    'OAuth Scope:':'نطاق OAuth:','A title is required.':'العنوان مطلوب.','Maximum file size is 5 MB.':'الحد الأقصى لحجم الملف 5 ميغابايت.',
    'Allow pop-ups to print the report.':'اسمح بالنوافذ المنبثقة لطباعة التقرير.','Generate a report first.':'أنشئ تقريراً أولاً.',
    'Apps Script URL is not configured.':'لم يتم إعداد عنوان Apps Script.','Disconnected from workspace.':'تم قطع الاتصال بمساحة العمل.',
    'Interface language':'لغة الواجهة','Appearance & language':'المظهر واللغة','Theme':'المظهر',
    'System default':'إعداد النظام','Dark':'داكن','Light':'فاتح',
    'Language changes page direction. User-authored content is preserved.':'تغيير اللغة يبدل اتجاه الصفحة. يبقى المحتوى الذي كتبه المستخدم كما هو.',
    'TIME':'الوقت','ACTION':'الإجراء','RECORD':'السجل','DETAIL':'التفاصيل',
    'Workspace report generated':'تم إنشاء تقرير مساحة العمل','Includes':'يتضمن','records and':'سجلات و',
    'evidence files.':'ملفات أدلة.','Page':'صفحة','results':'نتائج','Loading':'جارٍ التحميل',
    'All indexed types':'كل الأنواع المفهرسة','Domain metadata':'بيانات المجال الوصفية','Knowledge Index':'فهرس المعرفة',
    'No active records yet.':'لا توجد سجلات نشطة بعد.','No active skills yet.':'لا توجد مهارات نشطة بعد.',
    'The resource remains recoverable.':'يبقى المورد قابلاً للاستعادة.','Files remain private in Drive.':'تبقى الملفات خاصة في Drive.',
    'Choose an authorized account':'اختر حساباً مصرحاً به','Apps Script is running':'يعمل Apps Script',
    'Save':'حفظ','Saved':'تم الحفظ','Loading…':'جارٍ التحميل…','Error':'خطأ','Success':'نجاح',
    'Unknown':'غير معروف','Active':'نشط','Inactive':'غير نشط','Trash':'المهملات',
    'Select a template':'اختر قالباً','No template':'بلا قالب','Save settings':'حفظ الإعدادات',
    'A title is required.':'العنوان مطلوب.','Template schema must be valid JSON.':'يجب أن يكون مخطط القالب بصيغة JSON صحيحة.',
    'Could not load Drive Picker settings:':'تعذر تحميل إعدادات Drive Picker:','Manage templates':'إدارة القوالب'
  };
  function translateText(value, lang) {
    if (lang !== 'ar') return value;
    var raw=String(value),trimmed=raw.trim(),leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];
    var out=ar[trimmed];
    if(out===undefined){
      var icon=trimmed.match(/^([^A-Za-z0-9\u0600-\u06FF]+)([A-Za-z].*)$/);if(icon){var rest=translateText(icon[2],lang);if(rest!==icon[2])out=icon[1]+rest;}
    }
    if(out===undefined){
      var m=trimmed.match(/^Saved domain (.+)\.$/); if(m)out='تم حفظ المجال '+m[1]+'.';
      m=trimmed.match(/^Saved template (.+)\.$/); if(m)out='تم حفظ القالب '+m[1]+'.';
      m=trimmed.match(/^Page (\d+) of (\d+) · (\d+) results$/); if(m)out='صفحة '+m[1]+' من '+m[2]+' · '+m[3]+' نتيجة';
      m=trimmed.match(/^Authorized as (.+)\.$/); if(m)out='مصرح به كـ '+m[1]+'.';
      m=trimmed.match(/^(\d+) file\(s\) uploaded privately\.$/); if(m)out='تم رفع '+m[1]+' ملفاً بشكل خاص.';
      m=trimmed.match(/^(\d+) new file\(s\); (\d+) already existed\.$/); if(m)out=m[1]+' ملف جديد؛ '+m[2]+' موجود بالفعل.';
      m=trimmed.match(/^(\d+) file\(s\) uploaded; (\d+) failed\. Review the list before retrying\.$/); if(m)out='تم رفع '+m[1]+' ملف؛ فشل '+m[2]+'. راجع القائمة قبل إعادة المحاولة.';
    }
    return out===undefined?raw:leading+out+trailing;
  }
  function skipText(node) {
    var p=node.parentElement;
    if(!p)return true;
    if(p.closest('#p2DynamicFields,#detailTitle,.record-card h3,.record-card p,.record-main strong,.record-main small,.phase2-item-main strong,.phase2-item-main small,.evidence-item strong,#detailContent p,#detailContent pre,#detailContent code,#reportOutput tbody td')) {
      if(p.closest('#overview'))return false;
      if(p.closest('button'))return false;
      return true;
    }
    return false;
  }
  var originalText=new WeakMap(), originalAttrs=new WeakMap();
  function applyAttributes(el,lang) {
    ['placeholder','title','aria-label','aria-description'].forEach(function(attr){
      if(!el.hasAttribute(attr))return;
      var attrs=originalAttrs.get(el);if(!attrs){attrs={};originalAttrs.set(el,attrs);}
      if(attrs[attr]===undefined)attrs[attr]=el.getAttribute(attr);
      var next=translateText(attrs[attr],lang);
      if(el.getAttribute(attr)!==next)el.setAttribute(attr,next);
    });
  }
  function applyText(node,lang) {
    if(skipText(node))return;
    if(!originalText.has(node))originalText.set(node,node.nodeValue);
    var next=translateText(originalText.get(node),lang);
    if(node.nodeValue!==next)node.nodeValue=next;
  }
  function applyNode(node,lang) {
    if(node.nodeType===3){applyText(node,lang);return;}
    if(node.nodeType!==1&&node.nodeType!==9&&node.nodeType!==11)return;
    if(node.nodeType===1)applyAttributes(node,lang);
    if(node.querySelectorAll)node.querySelectorAll('*').forEach(function(el){applyAttributes(el,lang);});
    var walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),texts=[];
    while(walker.nextNode())texts.push(walker.currentNode);
    texts.forEach(function(textNode){applyText(textNode,lang);});
  }
  function applyLanguage() {
    var lang=localStorage.getItem('sl_language')==='ar'?'ar':'en';
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.documentElement.dataset.uiLanguage=lang;
    applyNode(document.body,lang);
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={translateText:translateText,arabic:ar};
  if(typeof window!=='undefined'&&typeof document!=='undefined'){
    window.shamikhLabsI18n={translateText:translateText,apply:applyLanguage};
    ['alert','confirm','prompt'].forEach(function(name){var original=window[name].bind(window);window[name]=function(message,second){var lang=localStorage.getItem('sl_language')==='ar'?'ar':'en';var translated=translateText(String(message),lang);return name==='prompt'?original(translated,second):original(translated);};});
    applyLanguage();
    var observer=new MutationObserver(function(records){
      var lang=document.documentElement.dataset.uiLanguage==='ar'?'ar':'en';
      records.forEach(function(record){
        if(record.type==='attributes'&&record.target===document.documentElement){applyNode(document.body,lang);return;}
        record.addedNodes&&record.addedNodes.forEach(function(n){applyNode(n,lang);});
        if(record.type==='characterData')applyNode(record.target,lang);
      });
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true});
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-ui-language']});
    window.addEventListener('storage',function(e){if(e.key==='sl_language')applyLanguage();});
  }
})(typeof window!=='undefined'?window:globalThis);
