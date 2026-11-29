import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useSpring, useTransform, useMotionValue, animate } from 'framer-motion';
import {
  Bell, HelpCircle, Plus, SlidersHorizontal, MoreHorizontal, ArrowUpRight, Archive, Copy, Trash2,
  User, Download, X, CalendarDays, Clock3, ChevronRight, AlertCircle, Check,
} from 'lucide-react';
import { Button, Card, Pill, Segmented, StatusDot, Avatar } from '../components/ui';
import { SearchTrigger } from '../components/Spotlight';
import { BRIEFS, MARQUES, STATUTS, CHARGE } from '../data';
import { spring, springFast, springFlick, press, pressCard, stagger, rise, easeApple, project } from '../motion';

const salut = () => { const h = new Date().getHours(); return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; };
const dueLabel = (j, statut) => {
  if (statut === 'livre') return { text: 'Livré', tone: 'muted' };
  if (j < 0) return { text: `En retard de ${-j} j`, tone: 'late' };
  if (j === 0) return { text: "Aujourd'hui", tone: 'soon' };
  if (j <= 3) return { text: `Dans ${j} j`, tone: 'soon' };
  const d = new Date(); d.setDate(d.getDate() + j);
  return { text: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), tone: 'normal' };
};

export default function Dashboard({ onOpenSearch, onNew }) {
  const [loading, setLoading] = useState(true);
  const [briefs, setBriefs] = useState(BRIEFS);
  const [tab, setTab] = useState('encours');
  const [mine, setMine] = useState(false);
  const [marque, setMarque] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [periode, setPeriode] = useState('tout');
  const [open, setOpen] = useState(null);
  const [undo, setUndo] = useState(null);

  // Seuil de Doherty : squelette visible < 300 ms, puis contenu en cascade
  useEffect(() => { const t = setTimeout(() => setLoading(false), 260); return () => clearTimeout(t); }, []);

  const actifs = briefs.filter((b) => b.statut !== 'livre');
  const retard = actifs.filter((b) => b.jours < 0);
  const urgents = actifs.filter((b) => b.priorite === 'urgent');
  const livres = briefs.filter((b) => b.statut === 'livre');
  const dansLesDelais = Math.round((livres.length ? 0.83 : 1) * 100);

  const counts = { encours: actifs.length, completes: livres.length, tous: briefs.length };
  const liste = useMemo(() => briefs
    .filter((b) => (tab === 'encours' ? b.statut !== 'livre' : tab === 'completes' ? b.statut === 'livre' : true))
    .filter((b) => (!mine || b.mine) && (!marque || b.marque === marque))
    .sort((a, b) => a.jours - b.jours), [briefs, tab, mine, marque]);

  const priorites = actifs.filter((b) => b.jours <= 3).sort((a, b) => a.jours - b.jours).slice(0, 3);

  const remove = (b, verb) => {
    setBriefs((l) => l.filter((x) => x.id !== b.id));
    setOpen(null);
    setUndo({ label: `« ${b.titre} » ${verb}`, restore: () => setBriefs((l) => [...l, b]) });
  };
  const setStatut = (id, statut) => setBriefs((l) => l.map((b) => (b.id === id ? { ...b, statut } : b)));

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 glass glass-edge">
        <div className="max-w-[1240px] mx-auto px-6 lg:px-10 h-[84px] flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[22px] sm:text-[32px] truncate font-semibold tracking-tighter leading-none">{salut()}, Studio</h1>
            <p className="text-[13px] sm:text-[14px] text-ink-2 mt-1.5 truncate">
              {actifs.length} briefs actifs
              {retard.length > 0 && <> · <span className="text-[#C4271D] font-medium">{retard.length} en retard</span></>}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="hidden md:block"><SearchTrigger onOpen={onOpenSearch} /></div>
            <div className="md:hidden"><SearchTrigger compact onOpen={onOpenSearch} /></div>
            <motion.button {...press} aria-label="Notifications" className="relative w-11 h-11 rounded-full grid place-items-center text-ink-2 hover:text-ink hover:bg-black/[0.05]">
              <Bell size={19} /><span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-st-urgent ring-2 ring-white" />
            </motion.button>
            <motion.button {...press} aria-label="Aide" className="hidden sm:grid w-11 h-11 rounded-full grid place-items-center text-ink-2 hover:text-ink hover:bg-black/[0.05]"><HelpCircle size={19} /></motion.button>
            <Button variant="primary" onClick={onNew} className="lg:hidden !px-0 w-11 sm:w-auto sm:!px-5" aria-label="Nouvelle demande"><Plus size={18} strokeWidth={2.5} /><span className="hidden sm:inline">Nouvelle</span></Button>
          </div>
        </div>
      </header>

      <div className="max-w-[1240px] mx-auto px-6 lg:px-10 pt-8">
        {loading ? <Skeleton /> : (
          <motion.div variants={stagger(0.05)} initial="hidden" animate="show" className="space-y-6">
            {/* KPI façon Santé / Fitness : chiffre monumental, indicateur minimal, couleur réservée au signal */}
            <motion.div variants={rise} className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              <Kpi label="Briefs actifs" value={actifs.length} foot={<Spark />} />
              <Kpi label="Urgents" value={urgents.length} foot={<Signal n={urgents.length} ok="Aucun urgent" ko="à arbitrer" tone="#FF9F0A" />} />
              <Kpi label="En retard" value={retard.length} foot={<Signal n={retard.length} ok="Tout est à l’heure" ko="à traiter aujourd’hui" tone="#FF453A" />} />
              <Kpi label="Dans les délais" value={dansLesDelais} suffix="%" foot={<Ring value={dansLesDelais} />} />
            </motion.div>

            <motion.div variants={rise} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4">
              <Priorites items={priorites} onOpen={setOpen} />
              <Charge />
            </motion.div>

            {/* Liste : peu de choix visibles (Hick/Miller), le reste regroupé dans « Filtres » */}
            <motion.section variants={rise}>
              <div className="flex flex-wrap items-center gap-3">
                <Segmented id="tabs" value={tab} onChange={setTab} options={[
                  { value: 'encours', label: 'En cours', count: counts.encours },
                  { value: 'completes', label: 'Complétés', count: counts.completes },
                  { value: 'tous', label: 'Tous', count: counts.tous },
                ]} />
                <Pill active={mine} onClick={() => setMine((v) => !v)}><User size={16} /> Mes briefs</Pill>
                {MARQUES.filter((m) => m.fav).map((m) => (
                  <Pill key={m.id} active={marque === m.id} dot={m.color} onClick={() => setMarque(marque === m.id ? '' : m.id)} className="hidden md:inline-flex">{m.label}</Pill>
                ))}
                <div className="relative ml-auto">
                  <Button variant="secondary" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen}><SlidersHorizontal size={17} /> Filtres</Button>
                  <FiltersPopover open={filtersOpen} onClose={() => setFiltersOpen(false)} periode={periode} setPeriode={setPeriode} />
                </div>
              </div>

              <Card className="mt-4 overflow-hidden">
                <div className="hidden md:grid grid-cols-[minmax(0,1fr)_170px_150px_48px_48px] gap-4 px-6 h-12 items-center text-[12px] font-semibold tracking-caps uppercase text-ink-2 border-b border-hairline">
                  <span>Demande</span><span>Statut</span><span>Échéance</span><span /><span />
                </div>
                <motion.ul layout className="divide-y divide-hairline">
                  <AnimatePresence initial={false}>
                    {liste.map((b) => <Row key={b.id} b={b} onOpen={() => setOpen(b)} onArchive={() => remove(b, 'archivé')} onDelete={() => remove(b, 'supprimé')} />)}
                  </AnimatePresence>
                  {liste.length === 0 && (
                    <li className="px-6 py-14 text-center">
                      <p className="text-[17px] font-semibold">Rien à afficher</p>
                      <p className="text-[15px] text-ink-2 mt-1">Aucun brief ne correspond à ces filtres.</p>
                      <Button variant="secondary" className="mt-4" onClick={() => { setMine(false); setMarque(''); setTab('tous'); }}>Réinitialiser les filtres</Button>
                    </li>
                  )}
                </motion.ul>
              </Card>
            </motion.section>
          </motion.div>
        )}
      </div>

      <DetailSheet brief={open} onClose={() => setOpen(null)} onStatut={setStatut} onArchive={(b) => remove(b, 'archivé')} />
      <UndoToast undo={undo} onClose={() => setUndo(null)} />
    </div>
  );
}

/* ── KPI ──────────────────────────────────────────────────────────────── */
function Counter({ value, suffix = '' }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => `${Math.round(v)}${suffix}`);
  useEffect(() => { const c = animate(mv, value, { type: 'spring', bounce: 0, duration: 0.9 }); return c.stop; }, [value]);
  return <motion.span className="tabular-nums">{rounded}</motion.span>;
}
function Kpi({ label, value, suffix, foot }) {
  return (
    <Card className="p-5 sm:p-6 flex flex-col min-h-[168px]">
      <span className="text-[14px] font-medium text-ink-2">{label}</span>
      <span className="font-display text-[48px] sm:text-[56px] font-semibold tracking-tightest leading-none mt-3"><Counter value={value} suffix={suffix} /></span>
      <div className="mt-auto pt-4">{foot}</div>
    </Card>
  );
}
function Signal({ n, ok, ko, tone }) {
  return n > 0
    ? <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink"><span className="w-2 h-2 rounded-full" style={{ background: tone }} />{n} {ko}</span>
    : <span className="inline-flex items-center gap-2 text-[13px] text-ink-2"><Check size={14} className="text-st-valide" strokeWidth={3} />{ok}</span>;
}
function Spark() {
  const pts = [3, 5, 4, 6, 5, 7, 6, 8];
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${2 + (i / (pts.length - 1)) * 116},${26 - p * 2.8}`).join(' ');
  return (
    <span className="inline-flex items-center gap-2.5 text-[13px] text-ink-2">
    <svg viewBox="0 0 120 28" width="96" height="22" aria-hidden>
      <motion.path d={d} fill="none" stroke="#1D1D1F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: easeApple }} />
    </svg>
    +2 cette semaine
    </span>
  );
}
function Ring({ value }) {
  const r = 11, c = 2 * Math.PI * r;
  return (
    <span className="inline-flex items-center gap-2.5 text-[13px] text-ink-2">
      <svg width="28" height="28" viewBox="0 0 28 28" className="-rotate-90" aria-hidden>
        <circle cx="14" cy="14" r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="3.5" />
        <motion.circle cx="14" cy="14" r={r} fill="none" stroke="#30D158" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ ...spring, duration: 1 }} />
      </svg>
      Objectif 90 %
    </span>
  );
}

/* ── Priorités du jour : 3 éléments max, une seule information par ligne ─ */
function Priorites({ items, onOpen }) {
  return (
    <Card className="p-2">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h2 className="text-[17px] font-semibold tracking-tight">À traiter en priorité</h2>
        <span className="hidden sm:inline text-[13px] text-ink-2">{items.length} sur les 3 prochains jours</span>
      </div>
      <ul>
        {items.map((b) => {
          const due = dueLabel(b.jours, b.statut);
          return (
            <motion.li key={b.id} {...pressCard}>
              <button onClick={() => onOpen(b)} className="w-full min-h-[64px] px-4 py-3 rounded-tile flex items-center gap-4 text-left hover:bg-black/[0.03] transition-colors">
                <span className={`w-1 self-stretch rounded-full ${due.tone === 'late' ? 'bg-st-urgent' : 'bg-st-warn'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold truncate">{b.titre}</span>
                  <span className="block text-[13px] text-ink-2 truncate">{b.demandeur} · {STATUTS[b.statut].label}</span>
                </span>
                <span className={`text-[14px] font-medium whitespace-nowrap ${due.tone === 'late' ? 'text-[#C4271D]' : 'text-ink'}`}>{due.text}</span>
                <ChevronRight size={18} className="text-ink-3" />
              </button>
            </motion.li>
          );
        })}
        {items.length === 0 && <li className="px-4 py-6 text-[15px] text-ink-2">Rien d’urgent — belle journée.</li>}
      </ul>
    </Card>
  );
}

function Charge() {
  const pct = (CHARGE.semaine / CHARGE.capacite) * 100;
  return (
    <Card className="p-6 flex flex-col">
      <div className="flex items-center gap-2 text-[14px] font-medium text-ink-2"><CalendarDays size={16} /> Charge de la semaine</div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-display text-[44px] font-semibold tracking-tightest leading-none tabular-nums">{CHARGE.semaine}</span>
        <span className="text-[17px] text-ink-2">/ {CHARGE.capacite} briefs</span>
      </div>
      <div className="mt-auto pt-5">
        <div className="h-2.5 rounded-full bg-black/[0.06] overflow-hidden">
          <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ ...spring, duration: 0.9 }} />
        </div>
        <p className="text-[13px] text-ink-2 mt-2">{CHARGE.capacite - CHARGE.semaine} créneaux disponibles</p>
      </div>
    </Card>
  );
}

/* ── Ligne de la liste ────────────────────────────────────────────────── */
function Row({ b, onOpen, onArchive, onDelete }) {
  const [menu, setMenu] = useState(false);
  const m = MARQUES.find((x) => x.id === b.marque);
  const due = dueLabel(b.jours, b.statut);
  return (
    <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={spring} className="relative">
      <motion.div
        {...pressCard} role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}
        className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_170px_150px_48px_48px] gap-x-4 gap-y-2 items-center px-6 py-4 min-h-[76px] cursor-pointer hover:bg-black/[0.02] transition-colors"
      >
        <div className="min-w-0 flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/10" style={{ background: m?.color }} title={m?.label} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold truncate">{b.titre}</span>
              {b.priorite !== 'normal' && (
                <span className={`hidden sm:inline shrink-0 text-[12px] font-semibold ${b.priorite === 'urgent' ? 'text-[#C4271D]' : 'text-[#B25E00]'}`}>
                  {b.priorite === 'urgent' ? 'Urgent' : '↑ Prioritaire'}
                </span>
              )}
            </div>
            <div className="text-[13px] text-ink-2 truncate">{b.demandeur} · {b.type}</div>
          </div>
        </div>
        <div className="hidden md:block"><StatusDot color={STATUTS[b.statut].color} label={STATUTS[b.statut].label} /></div>
        <div className={`text-[14px] md:text-[15px] whitespace-nowrap ${due.tone === 'late' ? 'text-[#C4271D] font-medium' : due.tone === 'muted' ? 'text-ink-2' : 'text-ink'}`}>{due.text}</div>
        <div className="hidden md:block"><Avatar initial={b.assigne} size={30} tone={b.assigne === 'K' ? '#5E5CE6' : '#FF7A59'} /></div>
        <div className="hidden md:block relative" onClick={(e) => e.stopPropagation()}>
          <motion.button {...press} aria-label="Plus d’actions" onClick={() => setMenu((v) => !v)} className="w-11 h-11 rounded-full grid place-items-center text-ink-2 hover:bg-black/[0.05]"><MoreHorizontal size={19} /></motion.button>
          <Menu open={menu} onClose={() => setMenu(false)} items={[
            { icon: ArrowUpRight, label: 'Ouvrir', on: onOpen },
            { icon: Copy, label: 'Dupliquer', on: () => {} },
            { icon: Archive, label: 'Archiver', on: onArchive },
            { icon: Trash2, label: 'Supprimer', on: onDelete, danger: true },
          ]} />
        </div>
      </motion.div>
    </motion.li>
  );
}

/* Menu contextuel ancré à son bouton : grandit depuis le coin du bouton */
function Menu({ open, onClose, items }) {
  useEffect(() => {
    if (!open) return;
    const close = () => onClose();
    const t = setTimeout(() => addEventListener('click', close, { once: true }), 0);
    return () => { clearTimeout(t); removeEventListener('click', close); };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={springFast}
          style={{ transformOrigin: 'top right' }} className="absolute right-0 top-12 z-20 w-52 glass glass-edge rounded-tile shadow-lift p-1.5">
          {items.map(({ icon: Icon, label, on, danger }) => (
            <button key={label} onClick={() => { on(); onClose(); }}
              className={`w-full h-11 px-3 rounded-[12px] flex items-center gap-3 text-[15px] hover:bg-black/[0.05] ${danger ? 'text-[#C4271D]' : 'text-ink'}`}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FiltersPopover({ open, onClose, periode, setPeriode }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.94, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={springFast}
            style={{ transformOrigin: 'top right' }} className="absolute right-0 top-14 z-20 w-[320px] glass glass-edge rounded-[18px] shadow-lift p-4">
            <div className="text-[13px] font-semibold text-ink-2 mb-2">Période</div>
            <Segmented id="periode" size="sm" value={periode} onChange={setPeriode} options={[
              { value: 'tout', label: 'Tout' }, { value: '7j', label: '7 j' }, { value: '30j', label: '30 j' }, { value: '3m', label: '3 mois' },
            ]} />
            <div className="text-[13px] font-semibold text-ink-2 mt-4 mb-2">Autres marques</div>
            <div className="flex flex-wrap gap-2">
              {MARQUES.filter((m) => !m.fav && m.id !== 'autre').map((m) => <Pill key={m.id} dot={m.color}>{m.label}</Pill>)}
            </div>
            <div className="h-px bg-hairline my-4" />
            <Button variant="ghost" className="w-full justify-start"><Download size={17} /> Exporter en CSV</Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Panneau de détail : glisser pour fermer (1:1, élan projeté) ───────── */
function DetailSheet({ brief, onClose, onStatut, onArchive }) {
  const x = useMotionValue(0);
  const scrim = useTransform(x, [0, 420], [1, 0]);
  useEffect(() => {
    if (!brief) return;
    x.set(0);
    const onKey = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [brief]);
  const m = brief && MARQUES.find((v) => v.id === brief.marque);
  return (
    <AnimatePresence>
      {brief && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/25" style={{ opacity: scrim }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog" aria-modal="true" aria-label={brief.titre}
            className="fixed top-2 right-2 bottom-2 z-50 w-[min(480px,calc(100vw-16px))] bg-white rounded-[24px] shadow-sheet flex flex-col overflow-hidden touch-pan-y"
            style={{ x }}
            initial={{ x: '105%' }} animate={{ x: 0, transition: spring }} exit={{ x: '105%', transition: springFast }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.04, right: 1 }}
            onDragEnd={(_, info) => {
              // Projection de l'élan : un petit geste vif suffit à fermer
              if (info.offset.x + project(info.velocity.x) > 200) onClose();
              else animate(x, 0, springFlick);
            }}
          >
            <div className="pt-3 flex justify-center"><span className="w-10 h-1 rounded-full bg-black/10" aria-hidden /></div>
            <div className="px-6 pt-3 pb-5 flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[13px] text-ink-2 flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: m?.color }} />{m?.label} · {brief.type}</div>
                <h2 className="font-display text-[26px] font-semibold tracking-tighter leading-tight mt-1.5">{brief.titre}</h2>
              </div>
              <motion.button {...press} onClick={onClose} aria-label="Fermer" className="w-11 h-11 rounded-full grid place-items-center bg-black/[0.05] text-ink-2 hover:text-ink"><X size={18} /></motion.button>
            </div>
            <div className="px-6 flex-1 overflow-auto">
              <div className="text-[13px] font-semibold text-ink-2 mb-2">Statut</div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(STATUTS).map(([id, s]) => (
                  <Pill key={id} active={brief.statut === id} dot={s.color} onClick={() => onStatut(brief.id, id)}>{s.label}</Pill>
                ))}
              </div>
              <dl className="mt-6 divide-y divide-hairline">
                {[
                  ['Demandeur', brief.demandeur, User],
                  ['Échéance', dueLabel(brief.jours, brief.statut).text, Clock3],
                  ['Priorité', brief.priorite === 'urgent' ? 'Urgent' : brief.priorite === 'prioritaire' ? 'Prioritaire' : 'Normal', AlertCircle],
                  ['Référence', brief.id, CalendarDays],
                ].map(([k, v, Icon]) => (
                  <div key={k} className="flex items-center gap-3 py-3.5">
                    <Icon size={17} className="text-ink-3" />
                    <dt className="w-28 text-[14px] text-ink-2">{k}</dt>
                    <dd className="flex-1 text-[15px] font-medium truncate">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="p-4 border-t border-hairline flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => onArchive(brief)}><Archive size={17} /> Archiver</Button>
              <Button variant="dark" className="flex-1">Ouvrir le brief <ArrowUpRight size={17} /></Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Annuler plutôt que confirmer (principe Apple « Agency ») ─────────── */
function UndoToast({ undo, onClose }) {
  useEffect(() => { if (!undo) return; const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [undo]);
  return (
    <AnimatePresence>
      {undo && (
        <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={spring}
          role="status" className="fixed z-50 left-1/2 -translate-x-1/2 bottom-[calc(24px+env(safe-area-inset-bottom))] h-12 pl-5 pr-2 rounded-pill bg-night text-white shadow-sheet flex items-center gap-4 text-[15px]">
          <span className="truncate max-w-[52vw]">{undo.label}</span>
          <button onClick={() => { undo.restore(); onClose(); }} className="h-9 px-4 rounded-pill bg-white/10 hover:bg-white/15 font-semibold text-lime">Annuler</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Chargement">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-[168px] rounded-card skeleton" />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4"><div className="h-[230px] rounded-card skeleton" /><div className="h-[230px] rounded-card skeleton" /></div>
      <div className="h-11 w-[420px] max-w-full rounded-pill skeleton" />
      <div className="h-[320px] rounded-card skeleton" />
    </div>
  );
}
