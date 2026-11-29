/* ════════════════════════════════════════════════════════════
   SWIPE.JS — Glisser pour fermer les tiroirs (refonte Apple)
   - Au doigt ou au stylet : le tiroir suit le doigt 1:1 vers la droite.
   - Un geste vif suffit : l'élan est projeté (fonction d'Apple) pour
     décider entre fermer et revenir en place.
   - Un mouvement d'abord vertical reste un défilement normal.
   - La fermeture passe par le voile du tiroir (son clic ferme déjà),
     donc toute la logique existante de fermeture est conservée.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const DRAWERS = [
    ['brief-drawer', 'drawer-overlay'],          // dashboard : détail d'un brief
    ['profile-drawer', 'profile-drawer-overlay'], // dashboard + formulaire : profil
    ['drawer', 'dr-overlay'],                    // formulaire : historique
  ];
  // Ressort Apple sans rebond, défini en CSS (--spring) ; repli si absent
  const EASE = 'var(--spring, cubic-bezier(.22,1,.36,1))';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const project = (v, d = 0.998) => ((v / 1000) * d) / (1 - d); // px/s → distance projetée

  function attach(el, overlay) {
    if (!el || el._bwSwipe) return;
    el._bwSwipe = true;
    el.style.touchAction = 'pan-y'; // les gestes horizontaux reviennent au script
    let s = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || e.button > 0) return;
      if (e.target.closest('input, textarea, select, [contenteditable], .no-swipe')) return;
      s = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, active: false, hist: [{ x: e.clientX, t: e.timeStamp }],
            base: el.style.transform, w: el.getBoundingClientRect().width };
    });

    el.addEventListener('pointermove', (e) => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
      if (!s.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { s = null; return; } // défilement vertical
        if (dx < 10 || Math.abs(dx) < Math.abs(dy)) return;
        s.active = true;
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        el.style.transition = 'none';
        if (overlay) overlay.style.transition = 'none';
      }
      // Suit le doigt 1:1, avec une légère résistance si on tire vers la gauche
      s.dx = dx > 0 ? dx : dx * 0.15;
      el.style.transform = `translateX(${s.dx}px)`;
      if (overlay) overlay.style.opacity = String(Math.max(0, 1 - s.dx / s.w));
      s.hist.push({ x: e.clientX, t: e.timeStamp }); if (s.hist.length > 5) s.hist.shift();
    });

    const end = (e, cancelled) => {
      if (!s || e.pointerId !== s.id) return;
      const st = s; s = null;
      if (!st.active) return;
      const a = st.hist[0], b = st.hist[st.hist.length - 1];
      const v = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
      const close = !cancelled && st.dx + project(v) > st.w * 0.45;
      const dur = reduce() ? 0 : 500;
      el.style.transition = dur ? `transform ${dur}ms ${EASE}` : 'none';
      if (overlay) overlay.style.transition = dur ? `opacity ${dur}ms ${EASE}` : 'none';
      // Empêche le clic qui suit un glisser (n'ouvre/ferme rien par erreur)
      const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      el.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0);

      const cleanup = () => {
        el.style.transition = ''; el.style.transform = st.base;
        if (overlay) { overlay.style.transition = ''; overlay.style.opacity = ''; }
      };
      if (close) {
        el.style.transform = 'translateX(105%)';
        if (overlay) overlay.style.opacity = '0';
        setTimeout(() => {
          if (overlay) overlay.click(); // ferme via la logique existante
          // Rend la main à la logique de fermeture : tiroirs à classe → on efface
          // notre transform ; tiroirs pilotés en style inline → on garde le leur.
          setTimeout(() => {
            el.style.transition = '';
            if (!st.base) el.style.transform = '';
            if (overlay) { overlay.style.transition = ''; overlay.style.opacity = ''; }
          }, 540);
        }, dur);
      } else {
        el.style.transform = st.base || '';
        if (overlay) overlay.style.opacity = '';
        setTimeout(cleanup, dur + 20);
      }
    };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
  }

  function init() { DRAWERS.forEach(([d, o]) => attach(document.getElementById(d), document.getElementById(o))); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.BWSwipe = { attach };
})();
