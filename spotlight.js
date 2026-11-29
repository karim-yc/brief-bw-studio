/* ════════════════════════════════════════════════════════════
   SPOTLIGHT.JS — Recherche ⌘K façon Spotlight (refonte Apple)
   - ⌘K / Ctrl+K partout ; flèches, Entrée, Échap.
   - Recherche tolérante : accents, casse et ordre des mots ignorés.
   - Dashboard : cherche dans les briefs chargés (allBriefs) et ouvre
     la fiche. Formulaire : propose les raccourcis et renvoie la
     recherche vers le dashboard (dashboard.html?q=…).
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BWSpotlight) return;

  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const onDashboard = /dashboard\.html$/.test(location.pathname) || typeof window.openDrawer === 'function';

  const css = `
  .bws-root{position:fixed;inset:0;z-index:9800;display:flex;align-items:flex-start;justify-content:center;padding:14vh 16px 16px;opacity:0;transition:opacity .18s cubic-bezier(.22,1,.36,1);pointer-events:none}
  .bws-root.open{opacity:1;pointer-events:auto}
  .bws-scrim{position:absolute;inset:0;background:rgba(0,0,0,.2)}
  .bws-panel{position:relative;width:100%;max-width:640px;border-radius:22px;overflow:hidden;
    background:rgba(255,255,255,.78);-webkit-backdrop-filter:saturate(180%) blur(22px);backdrop-filter:saturate(180%) blur(22px);
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.9),0 24px 80px rgba(0,0,0,.18);
    transform:scale(.96) translateY(-8px);transition:transform .32s cubic-bezier(.22,1,.36,1)}
  .bws-root.open .bws-panel{transform:none}
  .bws-head{display:flex;align-items:center;gap:12px;padding:0 20px;height:64px;border-bottom:1px solid rgba(0,0,0,.07)}
  .bws-head svg{flex-shrink:0;color:#6E6E73}
  .bws-input{flex:1;border:none !important;background:transparent !important;outline:none;font:inherit;font-size:1.1875rem;color:#1D1D1F;padding:0 !important;min-height:0 !important}
  .bws-input::placeholder{color:#8E8E93}
  .bws-kbd{font-size:.75rem;color:#6E6E73;border:1px solid rgba(0,0,0,.1);background:#fff;border-radius:8px;padding:4px 8px}
  .bws-list{max-height:50vh;overflow:auto;padding:8px;margin:0;list-style:none}
  .bws-sec{font-size:.75rem;font-weight:600;color:#6E6E73;padding:10px 12px 6px}
  .bws-item{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 12px;border:none;background:none;border-radius:14px;text-align:left;cursor:pointer;font:inherit;color:#1D1D1F}
  .bws-item.sel{background:rgba(0,0,0,.06)}
  .bws-ico{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:rgba(0,0,0,.05);color:#3A3A3C;flex-shrink:0;font-size:1.0625rem}
  .bws-ico.lime{background:#E2F129;color:#1A1C00}
  .bws-txt{min-width:0;flex:1}
  .bws-t{display:block;font-size:.9375rem;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bws-s{display:block;font-size:.8125rem;color:#6E6E73;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bws-empty{padding:32px 16px;text-align:center;color:#6E6E73;font-size:.9375rem}
  .bws-foot{display:flex;gap:16px;padding:10px 20px;border-top:1px solid rgba(0,0,0,.07);font-size:.75rem;color:#6E6E73}
  @media (prefers-reduced-motion:reduce){.bws-panel{transition:none;transform:none}}
  @media (prefers-reduced-transparency:reduce){.bws-panel{background:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}}
  @media (max-width:640px){.bws-root{padding:8px}.bws-foot{display:none}}`;

  const ACTIONS = [
    { id: 'new', icon: 'ti-plus', lime: true, title: 'Nouvelle demande', sub: 'Créer un brief', href: 'index.html' },
    { id: 'dash', icon: 'ti-layout-dashboard', title: 'Tableau de bord', sub: 'Toutes les demandes', href: 'dashboard.html' },
    { id: 'cal', icon: 'ti-calendar-month', title: 'Calendrier', sub: 'Échéances et planning', href: 'calendrier.html' },
    { id: 'stats', icon: 'ti-chart-bar', title: 'Statistiques', sub: 'Analyses et répartition', href: 'statistiques.html' },
  ];
  // Sur le formulaire : accès à l'historique local des briefs envoyés
  if (document.getElementById('btn-history')) ACTIONS.splice(1, 0, { id: 'hist', icon: 'ti-history', title: 'Mes briefs envoyés', sub: 'Historique de cet appareil', fn: () => document.getElementById('btn-history').click() });

  let root, input, list, items = [], sel = 0, lastFocus = null;

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div');
    root.className = 'bws-root';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `
      <div class="bws-scrim"></div>
      <div class="bws-panel" role="dialog" aria-modal="true" aria-label="Recherche">
        <div class="bws-head">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input class="bws-input" type="text" placeholder="Rechercher un brief, une marque, une personne…" autocomplete="off" spellcheck="false" aria-label="Rechercher">
          <span class="bws-kbd">Échap</span>
        </div>
        <ul class="bws-list" role="listbox"></ul>
        <div class="bws-foot"><span>↑ ↓ naviguer</span><span>↵ ouvrir</span><span>⌘K ouvrir / fermer</span></div>
      </div>`;
    document.body.appendChild(root);
    input = root.querySelector('.bws-input');
    list = root.querySelector('.bws-list');
    root.querySelector('.bws-scrim').addEventListener('click', close);
    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', onKey);
    list.addEventListener('mousemove', (e) => {
      const b = e.target.closest('.bws-item'); if (!b) return;
      const i = +b.dataset.i; if (i !== sel) { sel = i; mark(); }
    });
    list.addEventListener('click', (e) => { const b = e.target.closest('.bws-item'); if (b) run(items[+b.dataset.i]); });
  }

  function briefs() {
    try { return (typeof allBriefs !== 'undefined' && Array.isArray(allBriefs)) ? allBriefs : []; } catch (_) { return []; }
  }
  function statusOf(b) {
    try { const s = getStatut(b.briefId); return (typeof STATUS_LABELS !== 'undefined' && STATUS_LABELS[s]) || s || ''; } catch (_) { return ''; }
  }
  function marqueOf(b) {
    try { return typeof marqueLabel === 'function' ? marqueLabel(b._marqueId || b.marque) : (b.marque || ''); } catch (_) { return b.marque || ''; }
  }

  function render() {
    const words = norm(input.value).split(/\s+/).filter(Boolean);
    const match = (hay) => words.every((w) => hay.includes(w));
    const acts = ACTIONS.filter((a) => !words.length || match(norm(a.title + ' ' + a.sub)));
    let found = [];
    if (onDashboard) {
      found = briefs()
        .filter((b) => !b.archived)
        .map((b) => ({ b, hay: norm([b.contexte, b.description, b.briefId, b.demandeur, b.departement, b.typeDemande, marqueOf(b), statusOf(b)].join(' ')) }))
        .filter((x) => !words.length || match(x.hay))
        .slice(0, words.length ? 8 : 5)
        .map(({ b }) => ({ kind: 'brief', b, icon: 'ti-file-text', title: b.contexte || b.typeDemande || b.briefId, sub: [b.demandeur, statusOf(b), b.briefId].filter(Boolean).join(' · ') }));
    } else if (words.length) {
      found = [{ kind: 'search', icon: 'ti-search', title: `Chercher « ${input.value.trim()} » dans les demandes`, sub: 'Ouvre le tableau de bord' }];
    }
    items = [...found, ...acts.map((a) => ({ kind: 'action', ...a }))];
    let html = '', i = 0;
    if (found.length) {
      html += `<li class="bws-sec">${onDashboard ? (words.length ? 'Briefs' : 'Briefs récents') : 'Recherche'}</li>`;
      found.forEach((it) => { html += row(it, i++); });
    }
    if (acts.length) {
      html += `<li class="bws-sec">Aller à</li>`;
      acts.forEach((a) => { html += row({ kind: 'action', ...a }, i++); });
    }
    if (!items.length) html = `<li class="bws-empty">Aucun résultat pour « ${esc(input.value)} »</li>`;
    list.innerHTML = html;
    sel = Math.min(sel, Math.max(items.length - 1, 0));
    mark();
  }
  function row(it, i) {
    return `<li><button type="button" class="bws-item" role="option" data-i="${i}">
      <span class="bws-ico${it.lime ? ' lime' : ''}"><i class="ti ${it.icon}" aria-hidden="true"></i></span>
      <span class="bws-txt"><span class="bws-t">${esc(it.title)}</span><span class="bws-s">${esc(it.sub)}</span></span>
    </button></li>`;
  }
  function mark() {
    list.querySelectorAll('.bws-item').forEach((b) => {
      const on = +b.dataset.i === sel; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on);
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[sel]) run(items[sel]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  }
  function run(it) {
    if (it.kind === 'brief') {
      close();
      const idx = briefs().indexOf(it.b);
      if (typeof openDrawer === 'function') openDrawer(it.b.briefId, idx >= 0 ? idx : undefined);
    } else if (it.kind === 'search') {
      location.href = 'dashboard.html?q=' + encodeURIComponent(input.value.trim());
    } else if (it.fn) {
      close(); it.fn();
    } else if (it.href) {
      const here = location.pathname.split('/').pop() || 'index.html';
      if (here === it.href) close(); else location.href = it.href;
    }
  }

  function open(q) {
    if (!root) build();
    lastFocus = document.activeElement;
    input.value = q || '';
    sel = 0; render();
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
    setTimeout(() => input.focus(), 20);
  }
  function close() {
    if (!root) return;
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  const isOpen = () => !!root && root.classList.contains('open');

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault(); isOpen() ? close() : open();
    }
  });

  // Recherche transmise depuis une autre page : dashboard.html?q=…
  const q = new URLSearchParams(location.search).get('q');
  if (q && onDashboard) {
    const tryOpen = (n) => (briefs().length || n > 40) ? open(q) : setTimeout(() => tryOpen(n + 1), 150);
    window.addEventListener('load', () => tryOpen(0));
  }

  window.BWSpotlight = { open, close };
})();
