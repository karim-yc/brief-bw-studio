import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, HelpCircle, Clock3, Sparkles, ArrowRight, ArrowLeft, Check, X, RotateCcw, Save,
  Megaphone, Package, LayoutPanelTop, FileImage, MonitorSmartphone, CalendarDays, Pencil, Wand2,
} from 'lucide-react';
import { Button, Card, Pill, Segmented } from '../components/ui';
import { SearchTrigger } from '../components/Spotlight';
import { MARQUES, DEPARTEMENTS, TYPES, SOUS_OPTIONS, SUPPORTS, STEPS } from '../data';
import { spring, springFast, press, pressCard, stagger, rise, stepSlide, easeApple } from '../motion';

const ICONS = { Megaphone, Package, LayoutPanelTop, FileImage, MonitorSmartphone, Sparkles };

/* ── IA tolérante (loi de Postel) : accepte une phrase libre, sans format imposé ──
   « Post Insta lancement B&W Smash Burger, 12,90€, mi-juin, urgent » suffit. */
const MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
function parseBrief(raw) {
  const t = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const out = {};
  if (/b&w|bnw|black|burger/.test(t)) out.marque = 'bnw';
  else if (/marquise/.test(t)) out.marque = 'marquise';
  else if (/pokawa|poke/.test(t)) out.marque = 'pokawa';
  if (/insta|post|story|reel|campagne|lancement|promo|offre|reseaux/.test(t)) out.type = 'campagne';
  else if (/packag|boite|emballage|sac/.test(t)) out.type = 'packaging';
  else if (/vitr|facade|vitrine/.test(t)) out.type = 'vitrophanie';
  else if (/affiche|flyer|a3|a5/.test(t)) out.type = 'affiche';
  else if (/menu ?board|borne|ecran/.test(t)) out.type = 'menuboard';
  if (out.type === 'campagne') {
    if (/€|eur|prix|\d+[,.]\d{2}/.test(t)) out.genre = 'Produit avec prix';
    else if (/promo|offre|-\d+ ?%/.test(t)) out.genre = 'Promo & Offre';
    else out.genre = 'Image & Brand';
  }
  const supports = [];
  if (/insta|post|carre/.test(t)) supports.push('post');
  if (/story|reel/.test(t)) supports.push('story');
  if (/affiche|flyer/.test(t)) supports.push('affiche');
  if (/menu ?board|borne/.test(t)) supports.push('menuboard');
  if (supports.length) out.supports = supports;
  if (/urgent|asap|au plus vite|rapidement/.test(t)) out.priorite = 'urgent';
  const mi = t.match(/(debut|mi|fin)[- ]?(\w+)/);
  const m = mi && MOIS.indexOf(mi[2]);
  if (m >= 0) {
    const d = new Date(); const y = d.getMonth() > m ? d.getFullYear() + 1 : d.getFullYear();
    const day = mi[1] === 'debut' ? 3 : mi[1] === 'mi' ? 15 : 27;
    out.deadline = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  const titre = raw.split(/[,;\n]/)[0].trim();
  if (titre.length > 3) out.titre = titre.charAt(0).toUpperCase() + titre.slice(1);
  return out;
}

const SUGGESTIONS = [
  'Post Instagram lancement Smash Burger, 12,90 €, mi-juin, urgent',
  'Vitrine permanente Carré de Soie pour l’ouverture, fin juillet',
  'Nouveau packaging Pokawa, simulation initiale',
];

const EMPTY = { marque: '', departement: 'Marketing', nom: '', type: '', genre: '', titre: '', message: '', supports: [], deadline: '', priorite: 'normal', raisonUrgence: '' };

export default function BriefWizard({ onOpenSearch, onDone }) {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState({ ...EMPTY, nom: 'Moalla' });
  const [touched, setTouched] = useState({});
  const [filled, setFilled] = useState([]);        // champs pré-remplis par l'IA, surlignés un instant
  const [draftBanner, setDraftBanner] = useState(true);
  const [sent, setSent] = useState(false);
  const top = useRef(null);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

  /* Validation au fil de la saisie (au départ du champ), jamais seulement à l'envoi */
  const errors = useMemo(() => {
    const e = {};
    if (!data.marque) e.marque = 'Choisissez la marque concernée.';
    if (data.nom.trim().length < 2) e.nom = 'Indiquez votre prénom et nom pour que le studio sache à qui s’adresser.';
    if (!data.type) e.type = 'Choisissez un type de demande.';
    if (data.titre.trim().length < 4) e.titre = 'Donnez un titre de quelques mots.';
    if (!data.deadline) e.deadline = 'Choisissez une date souhaitée.';
    if (data.priorite === 'urgent' && data.raisonUrgence.trim().length < 4) e.raisonUrgence = 'Expliquez en une phrase pourquoi c’est urgent.';
    return e;
  }, [data]);
  const STEP_FIELDS = { 1: ['marque', 'nom', 'type'], 2: ['titre'], 3: ['deadline', 'raisonUrgence'], 4: [] };
  const stepValid = (s) => STEP_FIELDS[s].every((f) => !errors[f]);
  const err = (k) => (touched[k] ? errors[k] : null);

  const go = (to) => {
    if (to > step && !stepValid(step)) {
      setTouched((t) => ({ ...t, ...Object.fromEntries(STEP_FIELDS[step].map((f) => [f, true])) }));
      return;
    }
    setDir(to > step ? 1 : -1);
    setStep(to);
    top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  const applyAI = (fields) => {
    setData((d) => ({ ...d, ...fields }));
    setFilled(Object.keys(fields));
    setTimeout(() => setFilled([]), 1600);
  };

  if (sent) return <Sent data={data} onDone={onDone} />;

  return (
    <div className="min-h-screen pb-32">
      {/* Barre du haut en verre : le contenu défile dessous (profondeur) */}
      <header className="sticky top-0 z-30 glass glass-edge">
        <div className="max-w-[1080px] mx-auto px-6 lg:px-10 h-[72px] flex items-center gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-[22px] font-semibold tracking-tighter leading-tight">Nouvelle demande</h1>
            <p className="text-[13px] text-ink-2">Étape {step} sur 4 · {STEPS[step - 1].label}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden md:block"><SearchTrigger onOpen={onOpenSearch} /></div>
            <IconBtn label="Notifications" dot><Bell size={19} /></IconBtn>
            <IconBtn label="Historique"><Clock3 size={19} /></IconBtn>
            <IconBtn label="Aide"><HelpCircle size={19} /></IconBtn>
          </div>
        </div>
      </header>

      <div ref={top} className="max-w-[1080px] mx-auto px-6 lg:px-10 pt-8 scroll-mt-24">
        <AnimatePresence>
          {draftBanner && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={spring} className="overflow-hidden mb-6"
            >
              <div className="flex items-center gap-3 h-12 px-4 rounded-tile bg-white border border-hairline shadow-card text-[14px]">
                <span className="w-7 h-7 rounded-full bg-st-valide/15 text-[#1E8E3E] grid place-items-center"><RotateCcw size={14} /></span>
                <span className="flex-1"><b className="font-semibold">Brouillon restauré.</b> <span className="text-ink-2">Reprenez où vous en étiez.</span></span>
                <button onClick={() => { setData({ ...EMPTY }); setDraftBanner(false); }} className="h-9 px-3 rounded-pill text-[14px] font-medium text-ink-2 hover:bg-black/[0.04]">Repartir de zéro</button>
                <button onClick={() => setDraftBanner(false)} aria-label="Fermer" className="w-9 h-9 rounded-full grid place-items-center text-ink-2 hover:bg-black/[0.05]"><X size={16} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Stepper step={step} onGo={go} valid={stepValid} />

        <AIFill onApply={applyAI} />

        {/* Contenu de l'étape : transition latérale dans le sens de la progression */}
        <div className="relative mt-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} variants={stepSlide} initial="enter" animate="center" exit="exit">
              {step === 1 && <StepEssentiel data={data} set={set} touch={touch} err={err} filled={filled} />}
              {step === 2 && <StepContexte data={data} set={set} touch={touch} err={err} filled={filled} />}
              {step === 3 && <StepDeadline data={data} set={set} touch={touch} err={err} filled={filled} />}
              {step === 4 && <StepRecap data={data} onEdit={go} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Barre d'action collante, en verre, avec la zone de sécurité iPhone */}
      <div className="fixed bottom-0 left-0 lg:left-[264px] right-0 z-30 glass glass-edge pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-[1080px] mx-auto px-6 lg:px-10 h-[84px] flex items-center gap-3">
          {step > 1
            ? <Button variant="ghost" onClick={() => go(step - 1)}><ArrowLeft size={18} /> Retour</Button>
            : <Button variant="ghost"><Save size={17} /> Enregistrer le brouillon</Button>}
          <div className="ml-auto flex items-center gap-4">
            <span className="hidden sm:block text-[13px] text-ink-2">{Object.keys(errors).filter((f) => STEP_FIELDS[step].includes(f)).length === 0 ? 'Tout est prêt pour la suite' : 'Encore quelques champs'}</span>
            {step < 4
              ? <Button variant="primary" size="lg" onClick={() => go(step + 1)}>Suivant : {STEPS[step].label} <ArrowRight size={18} /></Button>
              : <Button variant="primary" size="lg" onClick={() => setSent(true)} disabled={Object.keys(errors).length > 0}>Envoyer le brief <ArrowRight size={18} /></Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Stepper : 4 étapes, barre de progression continue animée ─────────── */
function Stepper({ step, onGo, valid }) {
  return (
    <Card className="p-2">
      <div className="grid grid-cols-4 gap-1">
        {STEPS.map((s) => {
          const state = s.id < step ? 'done' : s.id === step ? 'current' : 'todo';
          return (
            <motion.button
              key={s.id} {...press} onClick={() => (s.id <= step || valid(step)) && onGo(s.id)}
              className={`relative text-left rounded-tile px-3 sm:px-4 py-3 min-h-[60px] flex items-center gap-3 transition-colors ${state === 'current' ? '' : 'hover:bg-black/[0.03]'}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              {state === 'current' && <motion.span layoutId="step-bg" transition={spring} className="absolute inset-0 rounded-tile bg-canvas" />}
              <span className={`relative w-8 h-8 shrink-0 rounded-full grid place-items-center text-[14px] font-semibold transition-colors duration-300
                ${state === 'done' ? 'bg-ink text-white' : state === 'current' ? 'bg-lime text-lime-ink' : 'bg-black/[0.06] text-ink-2'}`}>
                <AnimatePresence mode="wait" initial={false}>
                  {state === 'done'
                    ? <motion.span key="c" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springFast}><Check size={15} strokeWidth={3} /></motion.span>
                    : <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{s.id}</motion.span>}
                </AnimatePresence>
              </span>
              <span className="relative min-w-0 hidden sm:block">
                <span className={`block text-[15px] font-semibold truncate ${state === 'todo' ? 'text-ink-2' : 'text-ink'}`}>{s.label}</span>
                <span className="block text-[13px] text-ink-2 truncate">{s.sub}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="mx-2 mt-2 mb-1 h-1 rounded-full bg-black/[0.06] overflow-hidden">
        <motion.div className="h-full rounded-full bg-ink" initial={false} animate={{ width: `${((step - 0.5) / 4) * 100}%` }} transition={spring} />
      </div>
    </Card>
  );
}

/* ── Module « Remplissage IA » : accueillant, tolérant, avec suggestions ── */
function AIFill({ onApply }) {
  const [text, setText] = useState('');
  const [state, setState] = useState('idle'); // idle | thinking | done | empty
  const [count, setCount] = useState(0);
  const run = (value = text) => {
    if (!value.trim()) return;
    setState('thinking');
    // Seuil de Doherty : retour visuel immédiat, résultat en < 400 ms
    setTimeout(() => {
      const fields = parseBrief(value);
      const n = Object.keys(fields).length;
      setCount(n); setState(n ? 'done' : 'empty');
      if (n) onApply(fields);
    }, 380);
  };
  return (
    <div className="relative mt-6 rounded-card p-[1.5px] overflow-hidden">
      {/* Lueur subtile : un dégradé conique qui tourne derrière un filet de 1,5 px */}
      <div className="absolute inset-[-40%] ai-glow opacity-70" style={{ background: 'conic-gradient(from 0deg, #E2F129, #9AE6FF, #C7A6FF, #E2F129)' }} aria-hidden />
      <div className="relative bg-white rounded-[18.5px] p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="w-11 h-11 rounded-[14px] bg-night text-lime grid place-items-center shrink-0"><Sparkles size={20} /></span>
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold tracking-tight">Remplissage IA</h2>
            <p className="text-[15px] text-ink-2">Décrivez votre besoin avec vos mots. L’IA remplit le formulaire, vous vérifiez.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <textarea
            value={text} onChange={(e) => setText(e.target.value)} rows={2}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); }}
            placeholder="Ex : post Insta lancement Smash Burger, 12,90 €, mi-juin, urgent…"
            className="flex-1 resize-none rounded-tile bg-canvas border border-transparent focus:border-black/15 focus:bg-white outline-none px-4 py-3 text-[16px] leading-snug placeholder:text-ink-3 transition-colors"
          />
          <Button variant="dark" size="lg" onClick={() => run()} disabled={!text.trim() || state === 'thinking'} className="sm:self-stretch sm:h-auto">
            {state === 'thinking'
              ? <><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}><Wand2 size={18} /></motion.span> Analyse…</>
              : <><Wand2 size={18} /> Remplir avec l’IA</>}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 min-h-[36px]">
          <AnimatePresence mode="wait">
            {state === 'done' ? (
              <motion.span key="ok" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2 text-[14px] text-[#1E8E3E] font-medium">
                <Check size={16} strokeWidth={2.5} /> {count} champ{count > 1 ? 's' : ''} pré-rempli{count > 1 ? 's' : ''} — vérifiez puis continuez.
              </motion.span>
            ) : state === 'empty' ? (
              <motion.span key="ko" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[14px] text-ink-2">
                Rien de reconnu pour l’instant. Ajoutez la marque, le support ou une date — par exemple :
              </motion.span>
            ) : (
              <motion.span key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] text-ink-2 mr-1">Essayez :</motion.span>
            )}
          </AnimatePresence>
          {state !== 'done' && SUGGESTIONS.map((s) => (
            <motion.button key={s} {...press} onClick={() => { setText(s); run(s); }}
              className="h-9 px-3 rounded-pill bg-canvas hover:bg-black/[0.06] text-[13px] text-ink transition-colors max-w-full truncate">
              {s}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Étape 1 : L'essentiel ─────────────────────────────────────────────── */
function StepEssentiel({ data, set, touch, err, filled }) {
  const sous = SOUS_OPTIONS[data.type];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6">
      <Card className="p-6 sm:p-8">
        <Eyebrow>Étape 1 sur 4</Eyebrow>
        <h2 className="font-display text-[30px] font-semibold tracking-tighter leading-[1.1] mt-1">Qui fait la demande ?</h2>
        <p className="text-[15px] text-ink-2 mt-2">Le studio saura à qui répondre et pour quelle marque.</p>

        <Field label="Marque concernée" required error={err('marque')} highlight={filled.includes('marque')} className="mt-7">
          <div className="flex flex-wrap gap-2" onBlur={() => touch('marque')}>
            {MARQUES.map((m) => (
              <Pill key={m.id} active={data.marque === m.id} dot={m.id === 'autre' ? null : m.color} onClick={() => { set('marque', m.id); touch('marque'); }}>{m.label}</Pill>
            ))}
          </div>
        </Field>

        <div className="grid sm:grid-cols-2 gap-5 mt-6">
          <Field label="Département">
            <select value={data.departement} onChange={(e) => set('departement', e.target.value)}
              className="w-full h-12 px-4 rounded-tile bg-canvas border border-transparent focus:border-black/15 focus:bg-white outline-none text-[16px] appearance-none">
              {DEPARTEMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Prénom et nom" required error={err('nom')}>
            <Input value={data.nom} onChange={(v) => set('nom', v)} onBlur={() => touch('nom')} placeholder="Ex : Karim Moalla" autoComplete="name" />
          </Field>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <h2 className="text-[20px] font-semibold tracking-tight">Type de demande</h2>
        <p className="text-[15px] text-ink-2 mt-1">Choisissez la catégorie la plus proche — vous pourrez préciser ensuite.</p>
        <Field error={err('type')} highlight={filled.includes('type')} className="mt-5">
          {/* 6 grandes tuiles (loi de Fitts) — l'icône dit le type d'un coup d'œil */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TYPES.map((t) => {
              const Icon = ICONS[t.icon]; const active = data.type === t.id;
              return (
                <motion.button
                  key={t.id} type="button" {...pressCard} onClick={() => { set('type', t.id); set('genre', ''); touch('type'); }}
                  aria-pressed={active}
                  className={`relative min-h-[120px] rounded-tile border p-4 flex flex-col items-start justify-between text-left transition-colors duration-200
                    ${active ? 'bg-lime border-lime text-lime-ink' : 'bg-white border-hairline hover:border-black/20'}`}
                >
                  <span className={`w-10 h-10 rounded-[12px] grid place-items-center ${active ? 'bg-black/10' : 'bg-canvas text-ink'}`}><Icon size={19} /></span>
                  <span className="text-[15px] font-semibold leading-tight mt-3">{t.label}</span>
                  <AnimatePresence>
                    {active && (
                      <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={springFast}
                        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-ink text-lime grid place-items-center"><Check size={13} strokeWidth={3} /></motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </Field>

        {/* Sous-options révélées en cascade (follow-through / secondary action) */}
        <AnimatePresence mode="wait">
          {sous && (
            <motion.div key={data.type} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
              <div className="pt-6">
                <div className="text-[15px] font-semibold mb-3">{sous.titre}</div>
                <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-wrap gap-2">
                  {sous.options.map((o) => (
                    <motion.div key={o} variants={rise}>
                      <Pill active={data.genre === o} onClick={() => set('genre', o)}>{o}</Pill>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
}

/* ── Étape 2 : Le contexte ─────────────────────────────────────────────── */
function StepContexte({ data, set, touch, err, filled }) {
  const toggle = (id) => set('supports', data.supports.includes(id) ? data.supports.filter((s) => s !== id) : [...data.supports, id]);
  return (
    <Card className="p-6 sm:p-8 max-w-[820px] mx-auto">
      <Eyebrow>Étape 2 sur 4</Eyebrow>
      <h2 className="font-display text-[30px] font-semibold tracking-tighter leading-[1.1] mt-1">Le contexte</h2>
      <p className="text-[15px] text-ink-2 mt-2">Ce que le studio doit savoir pour bien démarrer.</p>
      <Field label="Titre de la demande" required error={err('titre')} highlight={filled.includes('titre')} className="mt-7">
        <Input value={data.titre} onChange={(v) => set('titre', v)} onBlur={() => touch('titre')} placeholder="Ex : Lancement Smash Burger" />
      </Field>
      <Field label="Message clé" hint="Facultatif — le texte exact, le ton, ce qui doit ressortir." className="mt-5">
        <textarea value={data.message} onChange={(e) => set('message', e.target.value)} rows={4}
          className="w-full rounded-tile bg-canvas border border-transparent focus:border-black/15 focus:bg-white outline-none px-4 py-3 text-[16px] resize-none" />
      </Field>
      <Field label="Supports à produire" highlight={filled.includes('supports')} className="mt-6">
        <motion.div variants={stagger(0.035)} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SUPPORTS.map((s) => {
            const on = data.supports.includes(s.id);
            return (
              <motion.button key={s.id} variants={rise} type="button" {...pressCard} onClick={() => toggle(s.id)} aria-pressed={on}
                className={`min-h-[64px] rounded-tile border px-4 py-3 text-left flex items-center gap-3 transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-hairline bg-white hover:border-black/20'}`}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold truncate">{s.label}</span>
                  <span className={`block text-[13px] ${on ? 'text-white/70' : 'text-ink-2'}`}>{s.format}</span>
                </span>
                <span className={`w-6 h-6 rounded-full grid place-items-center border ${on ? 'bg-lime border-lime text-lime-ink' : 'border-black/15'}`}>
                  {on && <Check size={13} strokeWidth={3} />}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </Field>
    </Card>
  );
}

/* ── Étape 3 : Deadline ────────────────────────────────────────────────── */
function StepDeadline({ data, set, touch, err, filled }) {
  const quick = (days) => { const d = new Date(); d.setDate(d.getDate() + days); set('deadline', d.toISOString().slice(0, 10)); touch('deadline'); };
  return (
    <Card className="p-6 sm:p-8 max-w-[820px] mx-auto">
      <Eyebrow>Étape 3 sur 4</Eyebrow>
      <h2 className="font-display text-[30px] font-semibold tracking-tighter leading-[1.1] mt-1">Deadline</h2>
      <p className="text-[15px] text-ink-2 mt-2">Planning souhaité et niveau de priorité.</p>
      <Field label="Date souhaitée" required error={err('deadline')} highlight={filled.includes('deadline')} className="mt-7">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-2 pointer-events-none" />
            <input type="date" value={data.deadline} onChange={(e) => set('deadline', e.target.value)} onBlur={() => touch('deadline')}
              className="h-12 pl-11 pr-4 rounded-tile bg-canvas border border-transparent focus:border-black/15 focus:bg-white outline-none text-[16px]" />
          </label>
          <Pill onClick={() => quick(7)}>Dans 1 semaine</Pill>
          <Pill onClick={() => quick(14)}>Dans 2 semaines</Pill>
        </div>
      </Field>
      <Field label="Priorité" highlight={filled.includes('priorite')} className="mt-6">
        <Segmented id="prio" value={data.priorite} onChange={(v) => set('priorite', v)}
          options={[{ value: 'normal', label: 'Normal' }, { value: 'prioritaire', label: 'Prioritaire' }, { value: 'urgent', label: 'Urgent' }]} />
      </Field>
      <AnimatePresence>
        {data.priorite === 'urgent' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
            <Field label="Pourquoi est-ce urgent ?" required error={err('raisonUrgence')} className="pt-5">
              <Input value={data.raisonUrgence} onChange={(v) => set('raisonUrgence', v)} onBlur={() => touch('raisonUrgence')} placeholder="Ex : ouverture du restaurant avancée au 12" />
            </Field>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

/* ── Étape 4 : Récap ───────────────────────────────────────────────────── */
function StepRecap({ data, onEdit }) {
  const m = MARQUES.find((x) => x.id === data.marque); const t = TYPES.find((x) => x.id === data.type);
  const rows = [
    { step: 1, label: 'Demandeur', value: `${data.nom || '—'} · ${data.departement}` },
    { step: 1, label: 'Marque', value: m?.label || '—' },
    { step: 1, label: 'Type', value: [t?.label, data.genre].filter(Boolean).join(' · ') || '—' },
    { step: 2, label: 'Titre', value: data.titre || '—' },
    { step: 2, label: 'Supports', value: data.supports.map((s) => SUPPORTS.find((x) => x.id === s)?.label).join(', ') || 'Aucun' },
    { step: 3, label: 'Date souhaitée', value: data.deadline ? new Date(data.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
    { step: 3, label: 'Priorité', value: data.priorite === 'urgent' ? `Urgent — ${data.raisonUrgence}` : data.priorite === 'prioritaire' ? 'Prioritaire' : 'Normal' },
  ];
  return (
    <Card className="p-6 sm:p-8 max-w-[820px] mx-auto">
      <Eyebrow>Étape 4 sur 4</Eyebrow>
      <h2 className="font-display text-[30px] font-semibold tracking-tighter leading-[1.1] mt-1">Tout est bon ?</h2>
      <p className="text-[15px] text-ink-2 mt-2">Relisez, modifiez si besoin, puis envoyez au studio.</p>
      <motion.dl variants={stagger(0.04)} initial="hidden" animate="show" className="mt-6 divide-y divide-hairline">
        {rows.map((r) => (
          <motion.div key={r.label} variants={rise} className="flex items-center gap-4 py-4">
            <dt className="w-36 shrink-0 text-[14px] text-ink-2">{r.label}</dt>
            <dd className="flex-1 text-[16px] font-medium min-w-0 truncate">{r.value}</dd>
            <button onClick={() => onEdit(r.step)} className="h-11 px-3 rounded-pill text-[14px] text-ink-2 hover:text-ink hover:bg-black/[0.04] inline-flex items-center gap-1.5"><Pencil size={14} /> Modifier</button>
          </motion.div>
        ))}
      </motion.dl>
    </Card>
  );
}

/* ── Confirmation d'envoi : coche dessinée (solid drawing / appeal) ───── */
function Sent({ data, onDone }) {
  return (
    <div className="min-h-screen grid place-items-center px-6">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="text-center max-w-[440px]">
        <div className="mx-auto w-20 h-20 rounded-full bg-lime grid place-items-center shadow-glow">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#1A1C00" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: easeApple, delay: 0.15 }} />
          </svg>
        </div>
        <h1 className="font-display text-[34px] font-semibold tracking-tighter mt-6">Brief envoyé</h1>
        <p className="text-[16px] text-ink-2 mt-2">« {data.titre || 'Votre demande'} » est arrivé au studio. Vous recevrez une réponse par email.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="secondary" onClick={() => location.reload()}>Nouvelle demande</Button>
          <Button variant="dark" onClick={onDone}>Voir mes demandes</Button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Petits composants ─────────────────────────────────────────────────── */
function Eyebrow({ children }) {
  return <div className="text-[12px] font-semibold tracking-caps text-ink-2 uppercase">{children}</div>;
}

function Field({ label, required, hint, error, highlight, className = '', children }) {
  return (
    <div className={className}>
      {label && (
        <div className="flex items-baseline gap-1 mb-2.5">
          <span className="text-[15px] font-semibold">{label}</span>
          {required && <span className="text-st-urgent" aria-hidden>*</span>}
          {hint && <span className="text-[13px] text-ink-2 ml-2">{hint}</span>}
        </div>
      )}
      {/* Surlignage bref des champs remplis par l'IA : on voit ce qui a changé */}
      <motion.div animate={highlight ? { backgroundColor: ['rgba(226,241,41,0.45)', 'rgba(226,241,41,0)'] } : {}} transition={{ duration: 1.4, ease: easeApple }} className="rounded-tile -m-1.5 p-1.5">
        {children}
      </motion.div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={springFast}
            className="text-[14px] text-[#C4271D] overflow-hidden pt-2" role="alert">{error}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Input({ value, onChange, ...props }) {
  return (
    <input value={value} onChange={(e) => onChange(e.target.value)} {...props}
      className="w-full h-12 px-4 rounded-tile bg-canvas border border-transparent focus:border-black/15 focus:bg-white outline-none text-[16px] placeholder:text-ink-3 transition-colors" />
  );
}

function IconBtn({ label, dot, children }) {
  return (
    <motion.button {...press} aria-label={label} className="relative w-11 h-11 rounded-full grid place-items-center text-ink-2 hover:text-ink hover:bg-black/[0.05]">
      {children}
      {dot && <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-st-urgent ring-2 ring-white" />}
    </motion.button>
  );
}
