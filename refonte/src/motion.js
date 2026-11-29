/* ── Physique du mouvement (apple-design §4) ─────────────────────────────
   Deux réglages, pensés comme chez Apple (amortissement + réponse) :
   - spring      : amorti critique, aucun rebond. Par défaut pour toute l'UI.
   - springFlick : léger rebond, réservé aux gestes qui portent de l'élan
                   (lancer un panneau, faire glisser une carte).          */
export const spring = { type: 'spring', bounce: 0, duration: 0.4 };
export const springFast = { type: 'spring', bounce: 0, duration: 0.28 };
export const springFlick = { type: 'spring', bounce: 0.18, duration: 0.45 };

/* Courbe « ease-out » expressive pour ce qui n'est pas un ressort (fondus, couleurs) */
export const easeApple = [0.22, 1, 0.36, 1];

/* Anticipation : micro-compression au pointer-down (pas au relâchement) */
export const press = { whileTap: { scale: 0.97 }, transition: springFast };
export const pressCard = { whileTap: { scale: 0.985 }, transition: springFast };

/* Apparition en cascade (follow-through / secondary action) */
export const stagger = (delay = 0.045) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: 0.04 } },
});
export const rise = {
  hidden: { opacity: 0, y: 8, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
  exit: { opacity: 0, y: 4, transition: { duration: 0.15, ease: easeApple } },
};

/* Transitions latérales entre étapes du formulaire (staging & arcs) :
   la direction suit le sens de la progression. */
export const stepSlide = {
  enter: (dir) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: spring },
  exit: (dir) => ({ x: dir > 0 ? -48 : 48, opacity: 0, transition: { duration: 0.18, ease: easeApple } }),
};

/* Projection de l'élan (apple-design §6) — fonction exacte de l'exemple Apple */
export const project = (velocity, decelerationRate = 0.998) =>
  ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
