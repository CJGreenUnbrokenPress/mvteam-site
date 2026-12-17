import React, { useEffect, useState } from 'react';
import { Brain, CheckCircle2, FileText, Flag, Lock, Settings } from 'lucide-react';
import {
  ParentLang,
  PublicProgramState,
  ScheduleGame,
  ScheduleTeam,
} from '../data/programData';
import { CoachAlertItem } from '../utils/directCoachAlerts';
import { CoachActionInbox } from './CoachActionInbox';
import { CoachToolsTab } from './CoachToolsTab';
import { ParentSlideComplianceTracker } from './ParentSlideComplianceTracker';
import { CoachCohesionVault } from './CoachCohesionVault';
import { CoachToolkitTab } from './CoachToolkitTab';

export type CoachWorkspaceSubTab = 'inbox' | 'slips' | 'compliance' | 'cohesion' | 'admin';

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
  coachAlerts: CoachAlertItem[];
  coachRedFlagCount: number;
  coachTotalUnreadCount: number;
  coachAlertsLoading: boolean;
  coachAlertsLastChecked: string;
  coachAlertsError: string | null;
  onRefreshCoachAlerts: () => void;
  onResolveCoachAlert: (alertId: string) => Promise<void>;
}

export const UnifiedCoachesTab: React.FC<UnifiedCoachesTabProps> = ({
  lang,
  activeTeam,
  publicState,
  resolvedBoysSchedule,
  resolvedGirlsSchedule,
  onUpdatePublicState,
  initialSubTab = 'inbox',
  autoScrollToPin = false,
  onConsumedAutoScroll,
  coachAlerts,
  coachRedFlagCount,
  coachTotalUnreadCount,
  coachAlertsLoading,
  coachAlertsLastChecked,
  coachAlertsError,
  onRefreshCoachAlerts,
  onResolveCoachAlert,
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
    isInbox?: boolean;
  }> = [
    {
      id: 'inbox',
      icon: Flag,
      labelEn: `🚩 Action Inbox (${coachTotalUnreadCount})`,
      labelEs: `🚩 Bandeja (${coachTotalUnreadCount})`,
      descEn:
        coachRedFlagCount > 0
          ? `${coachRedFlagCount} red-flag alert${coachRedFlagCount === 1 ? '' : 's'} need attention`
          : 'Live parent concerns, absences & intake',
      descEs:
        coachRedFlagCount > 0
          ? `${coachRedFlagCount} alerta${coachRedFlagCount === 1 ? '' : 's'} roja${coachRedFlagCount === 1 ? '' : 's'} pendiente${coachRedFlagCount === 1 ? '' : 's'}`
          : 'Alertas, ausencias y fichas en vivo',
      isInbox: true,
    },
    {
      id: 'slips',
      icon: FileText,
      labelEn: 'Weekly Eligibility Slips (21)',
      labelEs: 'Boletas Semanales (21)',
      descEn: 'Grade-level teachers · 2/page (11 sheets)',
      descEs: 'Maestros por grado · 2/hoja (11 hojas)',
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
            {isEs ? '21 Alumnos Activos · 5 Herramientas' : '21 Active Students · 5 Coach Modules'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={isEs ? 'Sub-pestañas de entrenadores' : 'Coach sub-tabs'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
        >
          {subTabs.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            const hasRedUrgent = Boolean(item.isInbox && coachRedFlagCount > 0);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(item.id)}
                className={`text-left px-3 py-3 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-2 ${
                  active
                    ? hasRedUrgent
                      ? 'bg-red-700 border-amber-300 text-white shadow-sm'
                      : 'bg-[#172554] border-[#F59E0B] text-white shadow-sm'
                    : hasRedUrgent
                      ? 'bg-red-50 hover:bg-red-100/80 border-red-400 text-red-950 ring-2 ring-red-400/40'
                      : 'bg-slate-50 hover:bg-blue-50/70 border-slate-200 text-[#172554]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    active
                      ? 'text-amber-300'
                      : hasRedUrgent
                        ? 'text-red-700'
                        : 'text-[#1e3a8a]'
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
                    {hasRedUrgent && !active && (
                      <span className="ml-auto inline-flex items-center rounded-full bg-red-600 text-white px-1.5 py-0.2 text-[10px] font-black animate-pulse shrink-0">
                        😈 {coachRedFlagCount}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[11px] font-semibold mt-0.5 truncate ${
                      active
                        ? hasRedUrgent
                          ? 'text-red-100'
                          : 'text-blue-200'
                        : hasRedUrgent
                          ? 'text-red-800'
                          : 'text-slate-500'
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

      {/* SUB-TAB 1: DIRECT COACH ACTION INBOX (RED-FLAG ALERTS) */}
      {subTab === 'inbox' && (
        <CoachActionInbox
          lang={lang}
          alerts={coachAlerts}
          redFlagCount={coachRedFlagCount}
          totalUnreadCount={coachTotalUnreadCount}
          loading={coachAlertsLoading}
          lastCheckedAt={coachAlertsLastChecked}
          fetchError={coachAlertsError}
          onRefresh={onRefreshCoachAlerts}
          onResolveAlert={onResolveCoachAlert}
        />
      )}

      {/* SUB-TAB 2: WEEKLY ELIGIBILITY HALF-PAGE SLIP BATCH PRINTER */}
      {subTab === 'slips' && <CoachToolsTab lang={lang} />}

      {/* SUB-TAB 3: LIVE 21-STUDENT PARENT COMPLIANCE TRACKER */}
      {subTab === 'compliance' && <ParentSlideComplianceTracker lang={lang} />}

      {/* SUB-TAB 4: PIN-PROTECTED TEAM COHESION & PSYCHOLOGY VAULT */}
      {subTab === 'cohesion' && <CoachCohesionVault lang={lang} />}

      {/* SUB-TAB 5: SITE, ANNOUNCEMENTS, SCORES, PHOTO STUDIO & COURT CLIPBOARD ADMIN */}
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
