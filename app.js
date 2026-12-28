const tabs = document.querySelectorAll('.tabs [role="tab"]');
const panels = document.querySelectorAll('.tab-panel');

function activate(id) {
  for (const t of tabs) {
    t.setAttribute('aria-selected', String(t.dataset.panel === id));
  }
  for (const p of panels) {
    const on = p.id === id;
    p.hidden = !on;
    p.classList.toggle('active', on);
  }
}

for (const t of tabs) {
  t.addEventListener('click', () => {
    const id = t.dataset.panel;
    activate(id);
    history.replaceState(null, '', '#' + id);
  });
}

const initial = location.hash.slice(1);
const ids = Array.from(panels, (p) => p.id);
activate(ids.includes(initial) ? initial : 'experience');

document.getElementById('year').textContent = new Date().getFullYear();