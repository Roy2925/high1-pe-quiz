(() => {
  const script = document.currentScript;
  const appId = script?.dataset.appId;
  const database = 'https://stars-6d723-default-rtdb.asia-southeast1.firebasedatabase.app';
  if (!appId) {
    console.error('firebase-stars.js 缺少 data-app-id');
    return;
  }

  const base = `${database}/apps/${encodeURIComponent(appId)}/stars`;
  const starred = new Set();
  const pending = new Map();
  let writing = Promise.resolve();
  let refreshing = false;

  function paint() {
    document.querySelectorAll('[data-star-id]').forEach(button => {
      const active = starred.has(button.dataset.starId);
      button.classList.toggle('is-starred', active);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '★' : '☆';
    });
  }

  function notifyApp() {
    window.dispatchEvent(new CustomEvent('quiz-stars-change', {
      detail: { ids: [...starred] },
    }));
  }

  function setStatus(message) {
    const status = document.getElementById('starSyncStatus');
    if (status) status.textContent = message;
  }

  function writePending(id) {
    writing = writing.then(async () => {
      if (!pending.has(id)) return;
      const value = pending.get(id);
      const response = await fetch(`${base}/${encodeURIComponent(id)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      if (!response.ok) throw new Error('Firebase write failed');
      if (pending.get(id) === value) pending.delete(id);
      if (pending.size === 0) setStatus('Firebase 星號同步中');
    }).catch(() => {
      setStatus('星號尚未同步，網路恢復後會重試');
    });
  }

  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    try {
      const response = await fetch(`${base}.json`);
      if (!response.ok) throw new Error('Firebase read failed');
      const remote = await response.json() || {};
      const previous = new Set(starred);
      starred.clear();
      Object.entries(remote).forEach(([id, value]) => {
        if (value === true) starred.add(id);
      });
      pending.forEach((value, id) => value ? starred.add(id) : starred.delete(id));
      paint();
      if (previous.size !== starred.size || [...previous].some(id => !starred.has(id))) {
        notifyApp();
      }
      if (pending.size) {
        [...pending.keys()].forEach(writePending);
      } else {
        setStatus('Firebase 星號同步中');
      }
    } catch {
      setStatus(pending.size
        ? '星號尚未同步，網路恢復後會重試'
        : '星號同步暫時中斷，稍後會重試');
    } finally {
      refreshing = false;
    }
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-star-id]');
    if (!button) return;

    const id = button.dataset.starId;
    const value = !starred.has(id);
    if (value) starred.add(id);
    else starred.delete(id);
    pending.set(id, value);
    paint();
    notifyApp();
    setStatus('星號同步中…');
    writePending(id);
  });

  document.addEventListener('DOMContentLoaded', () => {
    refresh();
    setInterval(refresh, 8000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refresh();
    });
  });
})();
