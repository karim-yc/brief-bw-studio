import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CornerDownLeft, Plus, FileText } from 'lucide-react';
import { BRIEFS, MARQUES, STATUTS } from '../data';
import { spring, easeApple } from '../motion';

/* Barre de recherche ⌘K façon Spotlight (loi de Jakob : un repère que tout le monde connaît).
   Recherche tolérante : ignore accents, casse et ordre des mots. */
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SearchTrigger({ onOpen, compact }) {
  return (
    <button
      onClick={onOpen}
      className={`group h-11 rounded-pill bg-black/[0.05] hover:bg-black/[0.07] transition-colors flex items-center gap-2.5 pl-4 pr-2 text-ink-2 ${compact ? 'w-11 justify-center px-0' : 'w-[320px]'}`}
      aria-label="Rechercher (⌘K)"
    >
      <Search size={17} />
      {!compact && <span className="text-[15px] flex-1 text-left whitespace-nowrap truncate">Rechercher…</span>}
      {!compact && <kbd className="h-7 px-2 rounded-[8px] bg-white border border-hairline text-[12px] font-medium text-ink-2 inline-flex items-center">⌘K</kbd>}
    </button>
  );
}

export default function Spotlight({ open, onClose, onNew }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef(null);

  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => input.current?.focus(), 10); } }, [open]);

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const items = [
      { kind: 'action', id: 'new', title: 'Nouvelle demande', sub: 'Créer un brief', icon: Plus },
      ...BRIEFS.map((b) => ({ kind: 'brief', id: b.id, title: b.titre, sub: `${b.id} · ${STATUTS[b.statut].label}`, icon: FileText, hay: norm(`${b.titre} ${b.id} ${b.demandeur} ${b.type} ${MARQUES.find((m) => m.id === b.marque)?.label}`) })),
    ];
    if (!words.length) return items.slice(0, 6);
    return items.filter((it) => words.every((w) => (it.hay || norm(it.title)).includes(w))).slice(0, 8);
  }, [q]);

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === 'Enter') { const r = results[sel]; if (r?.id === 'new') onNew(); onClose(); }
    if (e.key === 'Escape') onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: easeApple }}>
          {/* Voile léger : la recherche est une tâche courte, on atténue sans masquer */}
          <div className="absolute inset-0 bg-black/20" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label="Recherche"
            initial={{ opacity: 0, scale: 0.96, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={spring}
            className="relative w-full max-w-[640px] glass glass-edge rounded-[22px] shadow-sheet overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 h-16 border-b border-hairline">
              <Search size={20} className="text-ink-2" />
              <input
                ref={input} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={onKey}
                placeholder="Rechercher un brief, une marque, une personne…"
                className="flex-1 bg-transparent outline-none text-[19px] placeholder:text-ink-3"
              />
              <kbd className="text-[12px] text-ink-2 border border-hairline rounded-[8px] px-2 h-7 inline-flex items-center bg-white">Échap</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-auto p-2">
              {results.length === 0 && <li className="px-4 py-8 text-center text-ink-2 text-[15px]">Aucun résultat pour « {q} »</li>}
              {results.map((r, i) => (
                <li key={r.id}>
                  <button
                    onMouseEnter={() => setSel(i)}
                    onClick={() => { if (r.id === 'new') onNew(); onClose(); }}
                    className={`w-full flex items-center gap-3 px-3 h-14 rounded-[14px] text-left transition-colors ${i === sel ? 'bg-black/[0.06]' : ''}`}
                  >
                    <span className={`w-9 h-9 rounded-[10px] grid place-items-center ${r.kind === 'action' ? 'bg-lime text-lime-ink' : 'bg-black/[0.05] text-ink-2'}`}><r.icon size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium truncate">{r.title}</span>
                      <span className="block text-[13px] text-ink-2 truncate">{r.sub}</span>
                    </span>
                    {i === sel && <CornerDownLeft size={16} className="text-ink-3" />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
