import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO, ScheduleTeam } from '../data/programData';
import {
  DivisionTierKey,
  getRoleMeta,
  getTierMeta,
  PlayerRoleKey,
  ROLE_ORDER,
  TIER_ORDER,
  TRADING_CARDS_COPY,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  fetchTradingCardsFromCloud,
  loadCachedTradingCardImages,
  loadCachedTradingCardsRoster,
  saveCachedTradingCardImages,
  saveCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import { verifyFamilyPin } from '../utils/appsScript';
import { TradingCardItem } from './TradingCardItem';
import { TradingCardLightbox } from './TradingCardLightbox';
import { CoachCardsDrawer } from './CoachCardsDrawer';
import { OfficialRosterPosters } from './OfficialRosterPosters';

interface PlayerCardsTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  onOpenPlayerTools: (card: TradingCardSlot) => void;
}

export const PlayerCardsTab: React.FC<PlayerCardsTabProps> = ({
  lang,
  activeTeam,
  onOpenPlayerTools,
}) => {
  const copy = TRADING_CARDS_COPY[lang];
  const isGirls = activeTeam === 'girls';

  const [rosterState, setRosterState] = useState<TradingCardsRosterState>(() =>
    loadCachedTradingCardsRoster(activeTeam)
  );
  const [images, setImages] = useState<TradingCardImageMap>(() =>
    loadCachedTradingCardImages(activeTeam)
  );
  const [activeTier, setActiveTier] = useState<'all' | DivisionTierKey>('all');
  const [activeRole, setActiveRole] = useState<'all' | PlayerRoleKey>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [flippedCodes, setFlippedCodes] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [coachDrawerOpen, setCoachDrawerOpen] = useState<boolean>(false);

  // Optional Family PIN Gate
  const [familyPinInput, setFamilyPinInput] = useState<string>('');
  const [familyPinUnlocked, setFamilyPinUnlocked] = useState<boolean>(false);
  const [familyPinError, setFamilyPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState<boolean>(false);
  const pinInputRef = useRef<HTMLInputElement | null>(null);

  // Reload team-scoped roster & cloud data whenever Boys <-> Girls switches
  useEffect(() => {
    setRosterState(loadCachedTradingCardsRoster(activeTeam));
    setImages(loadCachedTradingCardImages(activeTeam));
    setActiveTier('all');
    setActiveRole('all');
    setSearchQuery('');
    setFlippedCodes({});
    setLightboxIndex(null);

    let active = true;
    void fetchTradingCardsFromCloud(activeTeam).then((res) => {
      if (!active) return;
      setRosterState(res.roster);
      setImages(res.images);
    });
    return () => {
      active = false;
    };
  }, [activeTeam]);

  const visibleCards = useMemo(
    () => rosterState.cards.filter((c) => c.visible !== false),
    [rosterState.cards]
  );

  const tierCounts = useMemo(() => {
    const counts: Record<'all' | DivisionTierKey, number> = {
      all: visibleCards.length,
      roster: 0,
      reserve: 0,
      ops: 0,
    };
    for (const c of visibleCards) {
      counts[c.tier] += 1;
    }
    return counts;
  }, [visibleCards]);

  const roleCounts = useMemo(() => {
    const counts: Record<PlayerRoleKey, number> = {
      PG: 0,
      SG: 0,
      SF: 0,
      PF: 0,
      C: 0,
      OPS: 0,
    };
    for (const c of visibleCards) {
      counts[c.role] += 1;
    }
    return counts;
  }, [visibleCards]);

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleCards.filter((card) => {
      if (activeTier !== 'all' && card.tier !== activeTier) return false;
      if (activeRole !== 'all' && card.role !== activeRole) return false;
      if (!q) return true;
      const roleMeta = getRoleMeta(card.role);
      const tierMeta = getTierMeta(card.tier);
      const haystack = [
        card.displayName,
        card.cardCode,
        `#${card.cardCode}`,
        card.grade,
        card.jerseyNumber,
        roleMeta.shortEn,
        roleMeta.fullEn,
        roleMeta.fullEs,
        tierMeta.labelEn,
        tierMeta.labelEs,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [visibleCards, activeTier, activeRole, searchQuery]);

  const facesLocked = rosterState.requireFamilyPinForFaces && !familyPinUnlocked;

  const handleToggleFlip = (cardCode: string) => {
    setFlippedCodes((prev) => ({ ...prev, [cardCode]: !prev[cardCode] }));
  };

  const handleVerifyFamilyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFamilyPinError(null);
    const cleaned = familyPinInput.trim();
    if (!cleaned) return;
    setVerifyingPin(true);
    const result = await verifyFamilyPin(cleaned);
    setVerifyingPin(false);
    if (result.ok) {
      setFamilyPinUnlocked(true);
      setFamilyPinInput('');
    } else {
      setFamilyPinError(copy.pinGateError);
    }
  };

  const handleCoachApply = (
    nextRoster: TradingCardsRosterState,
    nextImages: TradingCardImageMap
  ) => {
    setRosterState(nextRoster);
    setImages(nextImages);
    saveCachedTradingCardsRoster(nextRoster, activeTeam);
    saveCachedTradingCardImages(nextImages, activeTeam);
  };

  return (
    <div className="space-y-5">
      {/* 1. HERO HEADER */}
      <section
        className={`rounded-2xl text-white border-2 shadow-sm overflow-hidden ${
          isGirls
            ? 'bg-gradient-to-br from-[#0c4a6e] via-[#123763] to-[#172554] border-sky-400'
            : 'bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f172a] border-yellow-400'
        }`}
      >
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl bg-white border-2 p-1.5 shadow-md shrink-0 flex items-center justify-center ${
                isGirls ? 'border-sky-400' : 'border-yellow-400'
              }`}
            >
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-slate-950 ${
                    isGirls ? 'bg-sky-400' : 'bg-yellow-400'
                  }`}
                >
                  {isGirls
                    ? lang === 'es'
                      ? 'Femenil · Grados 6–8'
                      : 'Girls · Grades 6–8'
                    : lang === 'es'
                      ? `Varonil · ${visibleCards.length} Estudiantes`
                      : `Boys · ${visibleCards.length} Unique Students`}
                </span>
                <span className="rounded-md bg-white/15 border border-white/25 px-2 py-0.5 text-[11px] font-bold text-blue-100">
                  {lang === 'es' ? 'Colores por Posición' : 'Role-Colored Cards'}
                </span>
              </div>
              <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-tight">
                {isGirls ? copy.girlsPageTitle : copy.pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
                {isGirls ? copy.girlsPageSubtitle : copy.pageSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCoachDrawerOpen(true)}
            className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-xs sm:text-sm transition-colors"
          >
            <Settings2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {copy.coachSetupBtn}
          </button>
        </div>
      </section>

      {/* OFFICIAL 2026-27 BOYS ROSTER POSTERS (ROSTER PLAYERS, ACTIVE RESERVES, OPS CREW) */}
      {!isGirls && (
        <OfficialRosterPosters
          lang={lang}
          variant="grid"
          activeTier={activeTier}
          onSelectTier={(tier) => setActiveTier((prev) => (prev === tier ? 'all' : tier))}
        />
      )}

      {/* GIRLS COMING SOON BANNER */}
      {isGirls && (
        <section
          aria-label={copy.girlsComingSoonTitle}
          className="rounded-2xl bg-sky-50 border-2 border-sky-400 p-4 sm:p-5 flex items-start gap-3"
        >
          <Sparkles className="w-6 h-6 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="font-athletic text-lg font-black text-[#0c4a6e]">
              {copy.girlsComingSoonTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-800 mt-1 leading-relaxed">
              {copy.girlsComingSoonBody}
            </p>
          </div>
        </section>
      )}

      {/* OPTIONAL FAMILY PIN GATE */}
      {rosterState.requireFamilyPinForFaces && (
        <section
          aria-label={copy.pinGateTitle}
          className={`rounded-2xl border-2 p-4 shadow-xs ${
            familyPinUnlocked
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-amber-50 border-amber-400'
          }`}
        >
          {familyPinUnlocked ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-950 text-sm font-extrabold">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{copy.pinGateUnlockedText}</span>
              </div>
              <button
                type="button"
                onClick={() => setFamilyPinUnlocked(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-400 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                {copy.pinGateLockBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleVerifyFamilyPin} className="space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-athletic text-base font-black text-slate-950">
                    {copy.pinGateTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-800 mt-0.5">{copy.pinGateSubtitle}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={pinInputRef}
                  type="password"
                  inputMode="numeric"
                  value={familyPinInput}
                  onChange={(e) => setFamilyPinInput(e.target.value)}
                  placeholder={copy.pinGatePlaceholder}
                  className="min-h-[44px] w-48 px-3 py-2 rounded-xl bg-white border border-amber-400 text-sm font-bold text-slate-950 focus:outline-none focus:border-[#172554]"
                />
                <button
                  type="submit"
                  disabled={verifyingPin}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-sm font-extrabold inline-flex items-center gap-1.5"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  {copy.pinGateUnlockBtn}
                </button>
              </div>
              {familyPinError && (
                <p role="alert" className="text-xs font-bold text-red-700">
                  {familyPinError}
                </p>
              )}
            </form>
          )}
        </section>
      )}

      {/* 2. TWO-ROW FILTER BAR (DIVISION TIER + POSITION/ROLE) + SEARCH */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3.5">
        {/* Search & Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-[#172554]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={copy.clearFiltersBtn}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs font-extrabold text-slate-600 whitespace-nowrap">
            {copy.showingCount(filteredCards.length, visibleCards.length)}
          </p>
        </div>

        {/* ROW 1: DIVISION TIER FILTER PILLS */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            {copy.tierFilterLabel}
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.tierFilterLabel}>
            <button
              type="button"
              aria-pressed={activeTier === 'all'}
              onClick={() => setActiveTier('all')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors ${
                activeTier === 'all'
                  ? 'bg-[#172554] text-white border-[#172554] shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
              }`}
            >
              {copy.allTiersFilter} ({tierCounts.all})
            </button>
            {TIER_ORDER.map((tierKey) => {
              const meta = getTierMeta(tierKey);
              const selected = activeTier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTier(tierKey)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors ${
                    selected
                      ? meta.activeBtnClass
                      : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                  }`}
                >
                  {lang === 'es' ? meta.pluralEs : meta.pluralEn} ({tierCounts[tierKey]})
                </button>
              );
            })}
          </div>
        </div>

        {/* ROW 2: POSITION / ROLE FILTER PILLS */}
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            {copy.roleFilterLabel}
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.roleFilterLabel}>
            <button
              type="button"
              aria-pressed={activeRole === 'all'}
              onClick={() => setActiveRole('all')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors ${
                activeRole === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
              }`}
            >
              {copy.allRolesFilter}
            </button>
            {ROLE_ORDER.map((roleKey) => {
              const meta = getRoleMeta(roleKey);
              const selected = activeRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveRole(roleKey)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border inline-flex items-center gap-1.5 transition-colors ${
                    selected
                      ? meta.activeBtnClass
                      : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selected ? '#ffffff' : meta.accentHex }}
                    aria-hidden="true"
                  />
                  <span>
                    {roleKey === 'OPS'
                      ? lang === 'es'
                        ? 'Ops'
                        : 'Ops'
                      : `${roleKey}`}
                  </span>
                  <span className="opacity-80 text-[11px]">({roleCounts[roleKey]})</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. RESPONSIVE ROLE-COLORED CARDS GRID */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="font-athletic text-xl font-black text-[#172554]">{copy.noMatchesTitle}</p>
          <p className="text-sm text-slate-600">{copy.noMatchesBody}</p>
          <button
            type="button"
            onClick={() => {
              setActiveTier('all');
              setActiveRole('all');
              setSearchQuery('');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-sm"
          >
            {copy.clearFiltersBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredCards.map((card, idx) => (
            <TradingCardItem
              key={card.cardCode}
              card={card}
              imageDataUrl={images[card.cardCode]}
              lang={lang}
              isFlipped={Boolean(flippedCodes[card.cardCode])}
              facesLocked={facesLocked}
              onToggleFlip={() => handleToggleFlip(card.cardCode)}
              onOpenLightbox={() => setLightboxIndex(idx)}
              onOpenPlayerTools={onOpenPlayerTools}
              onRequestUnlockPin={() => pinInputRef.current?.focus()}
            />
          ))}
        </div>
      )}

      {/* 4. FULL-CARD LIGHTBOX */}
      {lightboxIndex !== null && (
        <TradingCardLightbox
          cards={filteredCards}
          activeIndex={lightboxIndex}
          images={images}
          lang={lang}
          facesLocked={facesLocked}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          onOpenPlayerTools={onOpenPlayerTools}
        />
      )}

      {/* 5. PIN-LOCKED COACH CARD SETUP DRAWER */}
      <CoachCardsDrawer
        open={coachDrawerOpen}
        lang={lang}
        activeTeam={activeTeam}
        rosterState={rosterState}
        images={images}
        onClose={() => setCoachDrawerOpen(false)}
        onApplySaved={handleCoachApply}
      />
    </div>
  );
};
