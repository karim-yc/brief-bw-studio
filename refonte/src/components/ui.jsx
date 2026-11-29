import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { press, pressCard, spring, springFast } from '../motion';

/* Bouton : réagit dès l'appui (scale .97 au pointer-down), zone ≥ 44 px (loi de Fitts) */
export function Button({ variant = 'secondary', size = 'md', className = '', children, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold select-none rounded-pill transition-colors duration-200 ease-apple disabled:opacity-40 disabled:pointer-events-none';
  const sizes = { sm: 'h-9 px-4 text-[13px]', md: 'h-11 px-5 text-[15px]', lg: 'h-[52px] px-7 text-[16px]' };
  const variants = {
    primary: 'bg-lime text-lime-ink hover:brightness-[0.97] shadow-[0_1px_0_rgba(0,0,0,0.06)]',
    dark: 'bg-ink text-white hover:bg-black',
    secondary: 'bg-white text-ink border border-hairline hover:bg-black/[0.03]',
    ghost: 'text-ink-2 hover:text-ink hover:bg-black/[0.04]',
  };
  return (
    <motion.button {...press} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </motion.button>
  );
}

/* Carte de base : blanche, rayon 20 px, filet ultra-fin, ombre douce */
export function Card({ className = '', children, ...props }) {
  return (
    <motion.div className={`bg-white rounded-card border border-hairline shadow-card ${className}`} {...props}>
      {children}
    </motion.div>
  );
}

/* Pilule de choix (marque, filtre, sous-option) — 44 px de haut, état coché animé */
export function Pill({ active, onClick, children, dot, className = '' }) {
  return (
    <motion.button
      type="button"
      {...press}
      onClick={onClick}
      aria-pressed={active}
      className={`relative h-11 px-4 rounded-pill text-[15px] font-medium inline-flex items-center gap-2 border transition-colors duration-200 ease-apple
        ${active ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-hairline hover:border-black/20'} ${className}`}
    >
      {dot && <span className={`w-2 h-2 rounded-full ${active ? 'ring-1 ring-white/60' : ''}`} style={{ background: dot }} />}
      {children}
      <AnimatePresence initial={false}>
        {active && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 16, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={springFast}
            className="overflow-hidden inline-flex"
          >
            <Check size={16} strokeWidth={2.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* Contrôle segmenté avec indicateur qui glisse (layoutId) — façon iOS */
export function Segmented({ value, onChange, options, id, size = 'md' }) {
  const h = size === 'sm' ? 'h-9 text-[13px]' : 'h-11 text-[15px]';
  return (
    <div className={`inline-flex p-1 rounded-pill bg-black/[0.05] ${size === 'sm' ? '' : ''}`} role="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`relative ${h} px-4 rounded-pill font-medium inline-flex items-center gap-2 transition-colors duration-200 ${active ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {active && (
              <motion.span layoutId={`seg-${id}`} transition={spring} className="absolute inset-0 rounded-pill bg-white shadow-card" />
            )}
            <span className="relative">{o.label}</span>
            {o.count !== undefined && (
              <span className={`relative text-[12px] tabular-nums ${active ? 'text-ink-2' : 'text-ink-3'}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* Statut : un point de couleur + libellé neutre (la couleur reste un indicateur, pas un aplat) */
export function StatusDot({ color, label }) {
  return (
    <span className="inline-flex items-center gap-2 text-[14px] text-ink">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
      {label}
    </span>
  );
}

export function Avatar({ initial, size = 32, tone = '#5E5CE6' }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full text-white font-semibold shrink-0"
      style={{ width: size, height: size, background: tone, fontSize: size * 0.4 }}
      aria-hidden
    >
      {initial}
    </span>
  );
}

export { pressCard };
