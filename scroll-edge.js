/* ════════════════════════════════════════════════════════════
   SCROLL-EDGE.JS — Fondu sous l'en-tête collant (refonte Apple)
   Au repos, l'en-tête n'a ni bordure ni ombre. Dès que du contenu
   passe dessous (la page a défilé), on ajoute la classe .is-scrolled
   qui affiche un léger fondu — comme les barres de navigation iOS.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const headers = () => document.querySelectorAll('.hdr');
  let ticking = false, last = null;
  function update() {
    ticking = false;
    const on = (window.scrollY || document.documentElement.scrollTop) > 4;
    if (on === last) return;
    last = on;
    headers().forEach(h => h.classList.toggle('is-scrolled', on));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update); else update();
})();
