import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Spotlight from './components/Spotlight';
import BriefWizard from './screens/BriefWizard';
import Dashboard from './screens/Dashboard';
import { easeApple } from './motion';

export default function App() {
  // Écran initial lisible dans l'URL (#wizard / #dashboard) pour partager un lien direct
  const [screen, setScreen] = useState(() => (location.hash === '#wizard' ? 'wizard' : 'dashboard'));
  const [spotlight, setSpotlight] = useState(false);

  useEffect(() => { history.replaceState(null, '', `#${screen}`); }, [screen]);
  useEffect(() => {
    const onHash = () => setScreen(location.hash === '#wizard' ? 'wizard' : 'dashboard');
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // ⌘K / Ctrl+K ouvre la recherche, partout
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSpotlight((v) => !v); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    // reducedMotion="user" : respecte « Réduire les animations » du système (déplacements retirés, fondus gardés)
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-canvas">
        <Sidebar screen={screen} onNavigate={setScreen} />
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={screen}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: easeApple }}
            >
              {screen === 'wizard'
                ? <BriefWizard onOpenSearch={() => setSpotlight(true)} onDone={() => setScreen('dashboard')} />
                : <Dashboard onOpenSearch={() => setSpotlight(true)} onNew={() => setScreen('wizard')} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <Spotlight open={spotlight} onClose={() => setSpotlight(false)} onNew={() => setScreen('wizard')} />
    </MotionConfig>
  );
}
