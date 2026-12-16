import React, { useEffect, useState } from 'react';
import { Brain, CheckCircle2, FileText, Lock, Settings } from 'lucide-react';
import {
  ParentLang,
  PublicProgramState,
  ScheduleGame,
  ScheduleTeam,
} from '../data/programData';
import { CoachToolsTab } from './CoachToolsTab';
import { ParentSlideComplianceTracker } from './ParentSlideComplianceTracker';
import { CoachCohesionVault } from './CoachCohesionVault';
import { CoachToolkitTab } from './CoachToolkitTab';

export type CoachWorkspaceSubTab = 'slips' | 'compliance' | 'cohesion' | 'admin';

interface UnifiedCoachesTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  publicState: PublicProgramState;
  resolvedBoysSchedule: ScheduleGame[];
  resolvedGirlsSchedule: ScheduleGame[];
  onUpdatePublicState: (updater: (prev: PublicProgramState) => PublicProgramState) => void;
  initialSubTab?: CoachWorkspaceSubTab;
  autoScrollToPin?: boolean;
  onConsumedAutoScroll?: () => void;
}

export const UnifiedCoachesTab: React.FC<UnifiedCoachesTabProps> = ({
  lang,
  activeTeam,
  publicState,
  resolvedBoysSchedule,
  resolvedGirlsSchedule,
  onUpdatePublicState,
  initialSubTab = 'slips',
  autoScrollToPin = false,
  onConsumedAutoScroll,
}) => {
  const isEs = lang === 'es';
  const [subTab, setSubTab] = useState<CoachWorkspaceSubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const subTabs: Array<{
    id: CoachWorkspaceSubTab;
    icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
    labelEn: string;
    labelEs: string;
    descEn: string;
    descEs: string;
    locked?: boolean;
  }> = [
    {
      id: 'slips',
      icon: FileText,
      labelEn: 'Weekly Eligibility Slips (21)',
      labelEs: 'Boletas Semanales (21)',
      descEn: '2-per-page half-sheet batch printer (11 sheets)',
      descEs: 'Impresora 2 por hoja · 11 hojas (Salón C105)',
    },
    {
      id: 'compliance',
      icon: CheckCircle2,
      labelEn: 'Parent Compliance (21)',
      labelEs: 'Firmas de Padres (21)',
      descEn: 'Live 17-slide sign-off tracker',
      descEs: 'Control en vivo de firmas (21 alumnos)',
    },
    {
      id: 'cohesion',
      icon: Brain,
      labelEn: 'Team Cohesion Vault',
      labelEs: 'Bóveda Cohesión',
      descEn: 'PIN-locked psychology & captain votes',
      descEs: 'Votos capitán y matriz (PIN)',
      locked: true,
    },
    {
      id: 'admin',
      icon: Settings,
      labelEn: 'Site, Banner & Photo Admin',
      labelEs: 'Admin Sitio, Alertas y Fotos',
      descEn: 'Banners, scores, photo studio & clipboard',
      descEs: 'Alertas, marcadores y álbum de fotos',
    },
  ];

  return (
    <div className="space-y-5">
      {/* UNIFIED COACHES SUB-TAB SWITCHER (HIDDEN WHEN PRINTING SLIPS) */}
      <nav
        aria-label={isEs ? 'Herramientas del Entrenador' : 'Coach workspace tools'}
        className="print:hidden no-print rounded-2xl bg-white border-2 border-[#1e3a8a]/25 p-3 shadow-xs space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
              {isEs
                ? 'Centro de Entrenadores · Co-Entrenadores Green y Nair (Salón C105)'
                : 'Coach Hub · Co-Coaches Green & Nair (Room C105)'}
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500">
            {isEs ? '21 Alumnos Activos · 4 Herramientas' : '21 Active Students · 4 Coach Modules'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={isEs ? 'Sub-pestañas de entrenadores' : 'Coach sub-tabs'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
        >
          {subTabs.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(item.id)}
                className={`text-left px-3.5 py-3 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-2.5 ${
                  active
                    ? 'bg-[#172554] border-[#F59E0B] text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-blue-50/70 border-slate-200 text-[#172554]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    active ? 'text-amber-300' : 'text-[#1e3a8a]'
                  }`}
                  aria-hidden={true}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black leading-tight flex items-center gap-1">
                    <span className="truncate">{isEs ? item.labelEs : item.labelEn}</span>
                    {item.locked && (
                      <Lock
                        className={`w-3 h-3 shrink-0 ${
                          active ? 'text-amber-300' : 'text-amber-600'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div
                    className={`text-[11px] font-semibold mt-0.5 truncate ${
                      active ? 'text-blue-200' : 'text-slate-500'
                    }`}
                  >
                    {isEs ? item.descEs : item.descEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      {/* SUB-TAB 1: WEEKLY ELIGIBILITY HALF-PAGE SLIP BATCH PRINTER */}
      {subTab === 'slips' && <CoachToolsTab lang={lang} />}

      {/* SUB-TAB 2: LIVE 29-STUDENT PARENT COMPLIANCE TRACKER */}
      {subTab === 'compliance' && <ParentSlideComplianceTracker lang={lang} />}

      {/* SUB-TAB 3: PIN-PROTECTED TEAM COHESION & PSYCHOLOGY VAULT */}
      {subTab === 'cohesion' && <CoachCohesionVault lang={lang} />}

      {/* SUB-TAB 4: SITE, ANNOUNCEMENTS, SCORES, PHOTO STUDIO & COURT CLIPBOARD ADMIN */}
      {subTab === 'admin' && (
        <CoachToolkitTab
          activeTeam={activeTeam}
          publicState={publicState}
          resolvedBoysSchedule={resolvedBoysSchedule}
          resolvedGirlsSchedule={resolvedGirlsSchedule}
          onUpdatePublicState={onUpdatePublicState}
          autoScrollToPin={autoScrollToPin}
          onConsumedAutoScroll={onConsumedAutoScroll}
        />
      )}
    </div>
  );
};
