import { useEffect, useState } from 'react';
import {
  Calendar,
  Clapperboard,
  ClipboardCheck,
  Dumbbell,
  Flame,
  LayoutGrid,
  Megaphone,
  MessageSquare,
} from 'lucide-react';
import { AtHomeLabTab } from './components/AtHomeLabTab';
import { BoardFilmTab } from './components/BoardFilmTab';
import { BulletinTab } from './components/BulletinTab';
import { ContactTab } from './components/ContactTab';
import { DrillLabTab } from './components/DrillLabTab';
import { EligibilityTab } from './components/EligibilityTab';
import { FuelGuideTab } from './components/FuelGuideTab';
import { ScheduleTab } from './components/ScheduleTab';
import { Lang, TabId, UI } from './data/teamData';
import { safeGetStorage, safeSetStorage } from './utils/helpers';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const stored = safeGetStorage('mv_lang', 'en');
    return stored === 'es' ? 'es' : 'en';
  });
  const [activeTab, setActiveTab] = useState<TabId>('bulletin');

  const t = UI[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    safeSetStorage('mv_lang', lang);
  }, [lang]);

  useEffect(() => {
    const clearPrintClasses = () => {
      document.body.classList.remove('print-eligibility', 'print-contact');
    };
    window.addEventListener('afterprint', clearPrintClasses);
    return () => window.removeEventListener('afterprint', clearPrintClasses);
  }, []);

  const handleNavigate = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: {
    id: TabId;
    label: string;
    mobLabel: string;
    icon: typeof Megaphone;
  }[] = [
    { id: 'bulletin', label: t.tabBulletin, mobLabel: t.mobBulletin, icon: Megaphone },
    { id: 'board', label: t.tabBoard, mobLabel: t.mobBoard, icon: Clapperboard },
    { id: 'schedule', label: t.tabSchedule, mobLabel: t.mobSchedule, icon: Calendar },
    { id: 'eligibility', label: t.tabEligibility, mobLabel: t.mobEligibility, icon: ClipboardCheck },
    { id: 'drills', label: t.tabDrills, mobLabel: t.mobDrills, icon: LayoutGrid },
    { id: 'home', label: t.tabHome, mobLabel: t.mobHome, icon: Dumbbell },
    { id: 'fuel', label: t.tabFuel, mobLabel: t.mobFuel, icon: Flame },
    { id: 'contact', label: t.tabContact, mobLabel: t.mobContact, icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Sticky Varsity Navy Header */}
      <header className="no-print sticky top-0 z-40 border-b border-white/15 bg-[#0f2547] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => handleNavigate('bulletin')}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 shadow-xs">
              <svg
                viewBox="0 0 64 64"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="26" fill="#d97706" stroke="#0f2547" strokeWidth="4" />
                <path
                  d="M6 32h52M32 6v52M14 14c10 9 10 27 0 36M50 14c-10 9-10 27 0 36"
                  fill="none"
                  stroke="#0f2547"
                  strokeWidth="3.2"
                />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="font-athletic block truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                {t.brandTitle}
              </span>
              <span className="block truncate text-[11px] font-semibold text-amber-300">
                mvteam.win · {t.brandSub}
              </span>
            </span>
          </button>

          {/* One-Tap English | Español Toggle */}
          <div
            className="flex shrink-0 items-center rounded-lg border border-white/25 bg-[#09172e] p-0.5"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-extrabold transition ${
                lang === 'en' ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('es')}
              aria-pressed={lang === 'es'}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-extrabold transition ${
                lang === 'es' ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              Español
            </button>
          </div>
        </div>

        {/* Desktop 7-Tab Bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-white/10 bg-[#0b1c38] md:block"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 py-5 pb-24 sm:px-5 md:pb-10">
        {activeTab === 'bulletin' && <BulletinTab lang={lang} onNavigate={handleNavigate} />}
        {activeTab === 'board' && <BoardFilmTab lang={lang} />}
        {activeTab === 'schedule' && <ScheduleTab lang={lang} />}
        {activeTab === 'eligibility' && <EligibilityTab lang={lang} />}
        {activeTab === 'drills' && <DrillLabTab lang={lang} />}
        {activeTab === 'home' && <AtHomeLabTab lang={lang} />}
        {activeTab === 'fuel' && <FuelGuideTab lang={lang} />}
        {activeTab === 'contact' && <ContactTab lang={lang} />}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white px-4 pt-5 pb-24 text-center text-xs text-slate-600 md:pb-6">
        <div className="mx-auto max-w-6xl space-y-1">
          <div className="font-bold text-[#0f2547]">{t.footerLeft}</div>
          <div>{t.footerRight}</div>
        </div>
      </footer>

      {/* Mobile Bottom 8-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-40 border-t border-slate-300 bg-white/95 backdrop-blur-xs md:hidden"
      >
        <div className="grid grid-cols-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[9.5px] font-bold transition ${
                  isActive
                    ? 'border-t-2 border-blue-700 bg-blue-50/70 text-blue-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="max-w-full truncate">{item.mobLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
