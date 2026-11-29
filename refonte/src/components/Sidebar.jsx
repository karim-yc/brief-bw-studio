import { motion } from 'framer-motion';
import { LayoutGrid, List, CalendarDays, BarChart3, Plus, Archive, ShieldCheck, Star } from 'lucide-react';
import { MARQUES } from '../data';
import { press, spring } from '../motion';
import { Avatar } from './ui';

/* Sidebar sombre (#0D0E11) conservée comme ancrage de la marque.
   - L'action la plus fréquente (« Nouvelle demande ») est un vrai bouton lime, en tête.
   - Mêmes noms de destination partout (« Calendrier », « Statistiques »).
   - Actions rares (Archivés, Gestion des accès) regroupées sous un séparateur, en plus discret. */
const NAV = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid },
  { id: 'demandes', label: 'Demandes', icon: List },
  { id: 'calendrier', label: 'Calendrier', icon: CalendarDays },
  { id: 'stats', label: 'Statistiques', icon: BarChart3 },
];

export default function Sidebar({ screen, onNavigate }) {
  return (
    <aside className="hidden lg:flex w-[264px] shrink-0 flex-col bg-night text-white h-screen sticky top-0">
      <div className="px-6 pt-7 pb-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-[10px] bg-white text-night grid place-items-center font-display font-black text-[15px] tracking-tighter">B</div>
        <div className="leading-none">
          <div className="text-[11px] font-semibold tracking-caps text-white/60">BRIEF</div>
          <div className="text-[17px] font-bold tracking-tight">Studio</div>
        </div>
      </div>

      <div className="px-4">
        <motion.button
          {...press}
          onClick={() => onNavigate('wizard')}
          className={`w-full h-12 rounded-tile font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-shadow duration-300
            ${screen === 'wizard' ? 'bg-lime text-lime-ink shadow-glow' : 'bg-lime text-lime-ink'}`}
        >
          <Plus size={18} strokeWidth={2.5} /> Nouvelle demande
        </motion.button>
      </div>

      <nav className="mt-6 px-3 flex flex-col gap-0.5" aria-label="Navigation principale">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = screen === id || (id === 'dashboard' && screen === 'dashboard');
          return (
            <motion.button
              key={id}
              {...press}
              onClick={() => onNavigate(id === 'demandes' ? 'dashboard' : id === 'dashboard' ? 'dashboard' : screen)}
              className={`relative h-11 px-3 rounded-[12px] flex items-center gap-3 text-[15px] font-medium transition-colors duration-200
                ${active ? 'text-white' : 'text-white/70 hover:text-white'}`}
            >
              {active && <motion.span layoutId="nav-active" transition={spring} className="absolute inset-0 rounded-[12px] bg-white/[0.08]" />}
              <Icon size={18} className="relative" />
              <span className="relative">{label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="mt-7 px-6 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-caps text-white/50">MARQUES FAVORITES</span>
        <Star size={14} className="text-white/40" />
      </div>
      <div className="mt-2 px-3 flex flex-col gap-0.5">
        {MARQUES.filter((m) => m.fav).map((m) => (
          <motion.button key={m.id} {...press} className="h-11 px-3 rounded-[12px] flex items-center gap-3 text-[15px] text-white/80 hover:bg-white/[0.06] hover:text-white">
            <span className="w-2.5 h-2.5 rounded-full ring-1 ring-white/20" style={{ background: m.color }} />
            <span className="flex-1 text-left">{m.label}</span>
            {m.count > 0 && <span className="text-[13px] tabular-nums text-white/50">{m.count}</span>}
          </motion.button>
        ))}
      </div>

      <div className="mt-auto px-3 pb-2 flex flex-col gap-0.5 border-t border-white/[0.06] pt-3 mx-3">
        <button className="h-10 px-2 rounded-[10px] flex items-center gap-3 text-[14px] text-white/55 hover:text-white">
          <Archive size={16} /> Archivés
        </button>
        <button className="h-10 px-2 rounded-[10px] flex items-center gap-3 text-[14px] text-white/55 hover:text-white">
          <ShieldCheck size={16} /> Gestion des accès
        </button>
      </div>

      <div className="px-5 py-4 flex items-center gap-3 border-t border-white/[0.06]">
        <Avatar initial="K" size={36} tone="#2C2C2E" />
        <div className="min-w-0">
          <div className="text-[14px] font-semibold truncate">Karim Y.-Cherif</div>
          <div className="text-[12px] text-white/55 truncate">Brand design lead</div>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-white/55" title="Synchronisé avec Supabase">
          <span className="w-1.5 h-1.5 rounded-full bg-st-valide" /> Sync
        </span>
      </div>
    </aside>
  );
}
