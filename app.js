// Контент и вкладки загружаются из content.yaml в рантайме.
// Парсер поддерживает ограниченный подмножество YAML: карты, списки,
// строковые скаляры; комментарии — только целые строки с "#".

function unquote(v) {
  const s = v.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\(.)/g, '$1');
  }
  return s;
}

function parseYaml(text) {
  const lines = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    lines.push({ indent: raw.length - raw.trimStart().length, text: raw.trim() });
  }
  let pos = 0;

  function parseNode(indent) {
    if (pos >= lines.length || lines[pos].indent !== indent) return null;
    if (lines[pos].text.startsWith('-')) {
      const arr = [];
      while (pos < lines.length && lines[pos].indent === indent && lines[pos].text.startsWith('-')) {
        const rest = lines[pos].text.slice(1).trim();
        pos++;
        if (rest === '') {
          arr.push(parseNode(indent + 1) ?? {});
          continue;
        }
        const m = rest.match(/^([^:]+):\s*(.*)$/);
        if (!m) {
          arr.push(unquote(rest));
          continue;
        }
        const item = {};
        const val = m[2];
        item[m[1]] = val.trim() === '' ? (parseNode(indent + 2) ?? {}) : unquote(val);
        const deeper = parseNode(indent + 2);
        if (deeper && typeof deeper === 'object' && !Array.isArray(deeper)) Object.assign(item, deeper);
        arr.push(item);
      }
      return arr;
    }
    const obj = {};
    while (pos < lines.length && lines[pos].indent === indent && !lines[pos].text.startsWith('-')) {
      const m = lines[pos].text.match(/^([^:]+):\s*(.*)$/);
      if (!m) throw new Error('Не разобрана строка: ' + lines[pos].text);
      pos++;
      const val = m[2];
      obj[m[1]] = val.trim() === '' ? (parseNode(indent + 2) ?? {}) : unquote(val);
    }
    return obj;
  }

  const root = parseNode(0);
  if (!root || typeof root !== 'object' || Array.isArray(root)) {
    throw new Error('Корень YAML должен быть картой');
  }
  return root;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function link(text, url) {
  const a = el('a', null, text);
  a.href = url;
  return a;
}

const isUrl = (v) => typeof v === 'string' && /^https?:\/\//.test(v);
const isEmail = (v) => typeof v === 'string' && v.includes('@');

function renderList(value, key) {
  if (value.every((v) => typeof v === 'string')) {
    const ul = el('ul', key === 'skills' ? 'skills' : null);
    for (const v of value) ul.appendChild(el('li', null, v));
    return ul;
  }
  if (value.every((v) => v && typeof v === 'object' && !Array.isArray(v) && v.text && v.url)) {
    const ul = el('ul', 'projects');
    for (const item of value) {
      const li = el('li');
      li.appendChild(link(item.text, item.url));
      if (item.description) li.appendChild(el('p', null, item.description));
      ul.appendChild(li);
    }
    return ul;
  }
  const wrap = el('div');
  for (const item of value) wrap.appendChild(renderCard(item));
  return wrap;
}

function renderCard(item) {
  const art = el('article', 'job');
  const entries = Object.entries(item);
  const first = entries.find(([, v]) => typeof v === 'string');
  if (first) art.appendChild(el('h3', null, first[1]));
  for (const [k, v] of entries) {
    if (typeof v === 'string') {
      if (first && v === first[1]) continue;
      if (k === 'period') art.appendChild(el('p', 'period', v));
      else art.appendChild(el('p', null, k + ': ' + v));
    } else if (Array.isArray(v)) {
      art.appendChild(renderList(v, k));
    } else if (v && typeof v === 'object') {
      art.appendChild(renderFields(v));
    }
  }
  return art;
}

function renderFields(obj) {
  const frag = document.createDocumentFragment();
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'title') {
      frag.appendChild(el('h2', null, v));
      continue;
    }
    if (typeof v === 'string') frag.appendChild(el('p', null, v));
    else if (Array.isArray(v)) frag.appendChild(renderList(v, k));
    else if (v && typeof v === 'object') frag.appendChild(renderFields(v));
  }
  return frag;
}

function renderProfile(p) {
  const header = document.getElementById('header');
  if (p.name) header.appendChild(el('h1', null, p.name));
  if (p.title) header.appendChild(el('p', 'title', p.title));
  const meta = el('p', 'meta');
  for (const [k, v] of Object.entries(p)) {
    if (k === 'name' || k === 'title' || k === 'summary') continue;
    if (isUrl(v)) meta.appendChild(link(k, v));
    else if (isEmail(v)) meta.appendChild(link(v, 'mailto:' + v));
    else meta.appendChild(el('span', null, v));
    meta.appendChild(document.createTextNode(' · '));
  }
  header.appendChild(meta);
  if (p.summary) header.appendChild(el('p', 'summary', p.summary));
}

function renderTabs(data) {
  const nav = document.getElementById('tabs');
  const panels = document.getElementById('panels');
  const keys = Object.keys(data).filter((k) => k !== 'profile');
  const buttons = [];

  keys.forEach((key, i) => {
    const section = data[key] && typeof data[key] === 'object' ? data[key] : {};
    const btn = el('button', null, section.title || key);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(i === 0));
    btn.dataset.panel = key;
    nav.appendChild(btn);
    buttons.push(btn);

    const panel = el('section', 'tab-panel' + (i === 0 ? ' active' : ''));
    panel.id = key;
    panel.setAttribute('role', 'tabpanel');
    if (i !== 0) panel.hidden = true;
    panel.appendChild(renderFields(section));
    panels.appendChild(panel);
  });

  function activate(id) {
    for (const b of buttons) b.setAttribute('aria-selected', String(b.dataset.panel === id));
    for (const p of panels.children) {
      const on = p.id === id;
      p.hidden = !on;
      p.classList.toggle('active', on);
    }
  }

  for (const b of buttons) {
    b.addEventListener('click', () => {
      activate(b.dataset.panel);
      history.replaceState(null, '', '#' + b.dataset.panel);
    });
  }

  const initial = location.hash.slice(1);
  activate(keys.includes(initial) ? initial : keys[0]);
}

async function main() {
  try {
    const res = await fetch('content.yaml', { cache: 'no-store' });
    if (!res.ok) throw new Error('content.yaml: HTTP ' + res.status);
    const data = parseYaml(await res.text());
    if (data.profile) renderProfile(data.profile);
    renderTabs(data);
  } catch (err) {
    const panels = document.getElementById('panels');
    panels.textContent = '';
    panels.appendChild(el('p', 'err', 'Ошибка загрузки контента: ' + err.message));
  }
  document.getElementById('year').textContent = new Date().getFullYear();
}

main();