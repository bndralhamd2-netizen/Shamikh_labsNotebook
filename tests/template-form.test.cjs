'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const uiSource = fs.readFileSync(path.join(root, 'phase2-ui.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const networkTemplate = {
  id: 'TPL-NETWORK',
  name: 'Network Troubleshooting',
  status: 'active',
  schema: { fields: [
    { key: 'problem_title', label: 'Problem Title', type: 'text', required: true },
    { key: 'symptoms', label: 'Symptoms', type: 'textarea', required: true },
    { key: 'environment', label: 'Environment', type: 'textarea' },
    { key: 'diagnosis', label: 'Diagnosis', type: 'textarea' },
    { key: 'root_cause', label: 'Root Cause', type: 'textarea' },
    { key: 'solution', label: 'Solution', type: 'textarea' },
    { key: 'verification', label: 'Verification', type: 'textarea' },
    { key: 'prevention', label: 'Prevention', type: 'textarea' }
  ] }
};

const labTemplate = {
  id: 'TPL-LAB',
  name: 'Practical Lab',
  status: 'active',
  schema: { fields: [
    { key: 'title', label: 'Lab Title', type: 'text', required: true },
    { key: 'objective', label: 'Objective', type: 'textarea', required: true },
    { key: 'environment', label: 'Environment', type: 'textarea' },
    { key: 'procedure', label: 'Procedure', type: 'textarea' },
    { key: 'observations', label: 'Observations', type: 'textarea' }
  ] }
};

class FakeElement {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.parent = null;
    this.dataset = {};
    this.style = {};
    this.listeners = {};
    this.value = '';
    this.checked = false;
    this.type = 'text';
    this.required = false;
    this.hidden = false;
    this.placeholder = '';
    this.textContent = '';
    this.className = '';
    this.innerHTML = '';
  }

  append(...items) {
    for (const item of items) {
      item.parent = this;
      this.children.push(item);
    }
  }

  appendChild(item) {
    this.append(item);
    return item;
  }

  replaceChildren(...items) {
    this.children = [];
    this.append(...items);
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  setAttribute() {}

  closest(selector) {
    let node = this;
    while (node) {
      if (selector === '.form-field' &&
          String(node.className).split(/\s+/).includes('form-field')) return node;
      node = node.parent;
    }
    return null;
  }

  querySelector(selector) {
    if (selector !== 'label') return null;
    const pending = [...this.children];
    while (pending.length) {
      const node = pending.shift();
      if (node.tag === 'label') return node;
      pending.push(...node.children);
    }
    return null;
  }

  querySelectorAll(selector) {
    if (selector !== '[data-p2-field]') return [];
    const found = [];
    const visit = node => {
      for (const child of node.children) {
        if (child.dataset.p2Field) found.push(child);
        visit(child);
      }
    };
    visit(this);
    return found;
  }
}

function makeHarness() {
  const elements = {};
  const genericLabels = {
    fTitle: 'Title *',
    fCategory: 'Category / Domain',
    fStatus: 'Status',
    fTags: 'Tags',
    fSummary: 'Short summary',
    fTheory: 'Theory / Explanation',
    fProcedure: 'Practical procedure / Commands',
    fResult: 'Actual result / Outcome',
    fLessons: 'Problems / Lessons learned',
    fProficiency: 'Proficiency',
    fCode: 'Code / Configuration',
    fCodeLanguage: 'Code language'
  };

  for (const [id, labelText] of Object.entries(genericLabels)) {
    const wrap = new FakeElement('div');
    wrap.className = 'form-field';
    const label = new FakeElement('label');
    label.textContent = labelText;
    const input = new FakeElement('input');
    input.id = id;
    wrap.append(label, input);
    elements[id] = input;
  }

  elements.fTitle.required = true;
  elements.fTitle.placeholder = 'Give this record a clear title';
  elements.p2TemplateSelect = new FakeElement('select');
  elements.p2Keywords = new FakeElement('input');
  elements.p2DynamicFields = new FakeElement('div');

  const templates = [networkTemplate, labTemplate];
  const windowStub = { __shamikhP2Templates: templates };
  const state = { templates };
  const $ = id => elements[id] || null;
  const documentStub = { createElement: tag => new FakeElement(tag) };

  const helperStart = uiSource.indexOf('function templateTitleFields_(');
  const helperEnd = uiSource.indexOf('function installTemplateFields(', helperStart);
  const bindingStart = uiSource.indexOf('    let userPickedTemplate=false;', helperEnd);
  const bindingEnd = uiSource.indexOf('\n    const modal=', bindingStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart &&
            bindingStart > helperEnd && bindingEnd > bindingStart,
            'template renderer and bindings should remain discoverable');

  const setup = new Function('document', '$', 'state', 'window', 'esc',
    uiSource.slice(helperStart, helperEnd) +
    uiSource.slice(bindingStart, bindingEnd) +
    '\nreturn { selectEl, reset: window.shamikhP2TemplateReset };'
  );
  const ui = setup(documentStub, $, state, windowStub, value => String(value ?? ''));

  return {
    elements,
    ui,
    windowStub,
    choose(id) {
      ui.selectEl.value = id;
      ui.selectEl.listeners.change({ stopPropagation() {} });
    },
    fields() {
      return elements.p2DynamicFields.querySelectorAll('[data-p2-field]');
    },
    values() {
      return Object.fromEntries(this.fields().map(field => [
        field.dataset.p2Field,
        field.type === 'checkbox' ? field.checked : field.value
      ]));
    }
  };
}

test('Network Troubleshooting uses one canonical Problem Title and hides generic content', () => {
  const h = makeHarness();
  h.ui.reset(null);
  h.elements.fTitle.value = 'Edge router packet loss';
  h.elements.fTheory.value = 'Keep this legacy value';
  h.choose(networkTemplate.id);

  assert.equal(h.elements.fTitle.closest('.form-field').querySelector('label').textContent, 'Problem Title *');
  assert.equal(h.fields().some(field =>
    ['title', 'problem_title'].includes(field.dataset.p2Field.toLowerCase())), false);
  assert.equal(h.fields().length, 7);
  for (const id of ['fSummary', 'fTheory', 'fProcedure', 'fResult', 'fLessons', 'fCode']) {
    assert.equal(h.elements[id].closest('.form-field').hidden, true, id);
  }
  for (const id of ['fCategory', 'fStatus', 'fTags']) {
    assert.equal(h.elements[id].closest('.form-field').hidden, false, id);
  }
  assert.equal(h.elements.fTheory.value, 'Keep this legacy value');

  h.fields().find(field => field.dataset.p2Field === 'symptoms').value = 'Intermittent packet loss';
  const content = h.windowStub.shamikhP2TemplateContent();
  assert.equal(content.problem_title, 'Edge router packet loss');
  assert.equal(content.symptoms, 'Intermittent packet loss');
});

test('a different structured template renders its fields and maps its title alias', () => {
  const h = makeHarness();
  h.ui.reset(null);
  h.elements.fTitle.value = 'Lab: VLAN isolation';
  h.choose(labTemplate.id);

  assert.equal(h.elements.fTitle.closest('.form-field').querySelector('label').textContent, 'Lab Title *');
  assert.deepEqual(h.fields().map(field => field.dataset.p2Field),
    ['objective', 'environment', 'procedure', 'observations']);
  h.fields().find(field => field.dataset.p2Field === 'objective').value = 'Verify VLAN separation';
  const content = h.windowStub.shamikhP2TemplateContent();
  assert.equal(content.title, 'Lab: VLAN isolation');
  assert.equal(content.objective, 'Verify VLAN separation');
});

test('switching templates preserves separate drafts and switching back restores each', () => {
  const h = makeHarness();
  h.ui.reset(null);
  h.elements.fTitle.value = 'Shared canonical title';

  h.choose(networkTemplate.id);
  h.fields().find(field => field.dataset.p2Field === 'symptoms').value = 'DHCP lease failure';
  h.choose(labTemplate.id);
  h.fields().find(field => field.dataset.p2Field === 'objective').value = 'Reproduce lease renewal';
  h.choose(networkTemplate.id);
  assert.equal(h.fields().find(field => field.dataset.p2Field === 'symptoms').value, 'DHCP lease failure');
  h.choose(labTemplate.id);
  assert.equal(h.fields().find(field => field.dataset.p2Field === 'objective').value, 'Reproduce lease renewal');
});

test('reopening and saving an existing record keeps canonical title and template content', () => {
  const h = makeHarness();
  const record = {
    id: 'SYNTHETIC-1',
    templateId: networkTemplate.id,
    title: 'Canonical title from record',
    content: {
      problem_title: 'Stale duplicate title',
      symptoms: 'Existing symptom',
      environment: 'Synthetic lab'
    },
    theory: 'Legacy explanation'
  };

  h.elements.fTitle.value = record.title;
  h.elements.fTheory.value = record.theory;
  h.ui.reset(record);
  assert.equal(h.elements.fTitle.value, 'Canonical title from record');
  assert.equal(h.fields().find(field => field.dataset.p2Field === 'symptoms').value, 'Existing symptom');

  const content = h.windowStub.shamikhP2TemplateContent();
  const savedPayload = { title: h.elements.fTitle.value.trim(), content };
  assert.equal(savedPayload.title, savedPayload.content.problem_title);
  assert.equal(savedPayload.content.symptoms, 'Existing symptom');
  assert.equal(h.elements.fTheory.value, 'Legacy explanation');
  assert.match(htmlSource, /content:typeof window\.shamikhP2TemplateContent==='function'\?window\.shamikhP2TemplateContent\(\):\{\}/);
  assert.match(htmlSource, /theory:\$\('fTheory'\)\.value\.trim\(\)/);
});

test('selecting No template restores generic fields and the canonical Title label', () => {
  const h = makeHarness();
  h.ui.reset(null);
  h.choose(networkTemplate.id);
  h.choose('');
  assert.equal(h.elements.fTitle.closest('.form-field').querySelector('label').textContent, 'Title *');
  for (const id of ['fSummary', 'fTheory', 'fProcedure', 'fResult', 'fLessons', 'fCode']) {
    assert.equal(h.elements[id].closest('.form-field').hidden, false, id);
  }
});

test('required template fields stay required and canonical title remains required', () => {
  const h = makeHarness();
  h.ui.reset(null);
  h.choose(networkTemplate.id);
  assert.equal(h.elements.fTitle.required, true);
  assert.equal(h.fields().find(field => field.dataset.p2Field === 'symptoms').required, true);
});
