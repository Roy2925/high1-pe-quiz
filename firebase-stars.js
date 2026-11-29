(() => {
  const script = document.currentScript;
  const appId = script?.dataset.appId;
  const db = 'https://stars-6d723-default-rtdb.asia-southeast1.firebasedatabase.app';
  if (!appId) return console.error('firebase-stars.js 缺少 data-app-id');
  const base = `${db}/apps/${encodeURIComponent(appId)}/stars`;
  const buttons = () => document.querySelectorAll('[data-star-id]');
  const starred = new Set();
  const pending = new Map();
  let writing = Promise.resolve();
  function paint() { buttons().forEach(button => { const active = starred.has(button.dataset.starId); button.classList.toggle('is-starred', active); button.setAttribute('aria-pressed', String(active)); }); }
  async function refresh() { try { const response = await fetch(`${base}.json`); if (!response.ok) throw new Error(); const remote = await response.json() || {}; starred.clear(); Object.entries(remote).forEach(([id, value]) => { if (value === true) starred.add(id); }); pending.forEach((value, id) => value ? starred.add(id) : starred.delete(id)); paint(); } catch { const status = document.getElementById('starSyncStatus'); if (status) status.textContent = '星號同步暫時中斷，稍後會重試'; } }
  document.addEventListener('click', event => { const button = event.target.closest('[data-star-id]'); if (!button) return; const id = button.dataset.starId, value = !starred.has(id); value ? starred.add(id) : starred.delete(id); pending.set(id, value); paint(); writing = writing.then(async () => { const latest = pending.get(id); const response = await fetch(`${base}/${encodeURIComponent(id)}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(latest) }); if (!response.ok) throw new Error('Firebase write failed'); if (pending.get(id) === latest) pending.delete(id); }).catch(() => { const status = document.getElementById('starSyncStatus'); if (status) status.textContent = '星號尚未同步，網路恢復後會重試'; }); });
  document.addEventListener('DOMContentLoaded', () => { refresh(); setInterval(refresh, 8000); document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); }); });
})();
