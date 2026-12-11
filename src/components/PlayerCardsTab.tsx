import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Search, Settings2, Unlock, X } from 'lucide-react';
import { ParentLang, ScheduleTeam } from '../data/programData';
import {
  formatFerpaSafeDisplayName,
  formatGradeLabel,
  getSquadMeta,
  getUnitRoleMeta,
  SQUAD_ORDER,
  SquadKey,
  TRADING_CARDS_COPY,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  fetchTradingCardsFromCloud,
  loadCachedTradingCardImages,
  loadCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import { TradingCardItem } from './TradingCardItem';
import { TradingCardLightbox } from './TradingCardLightbox';
import { CoachCardsDrawer } from './CoachCardsDrawer';

export interface PlayerCardsTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
}

const VALID_FAMILY_PINS = new Set(['2027', 'C105']);

export const PlayerCardsTab: React.FC<PlayerCardsTabProps> = ({ lang, activeTeam }) => {
  const [roster, setRoster] = useState<TradingCardsRosterState>(() =>
    loadCachedTradingCardsRoster()
  );
  const [images, setImages] = useState<TradingCardImageMap>(() =>
    loadCachedTradingCardImages()
  );

  const [selectedSquad, setSelectedSquad] = useState<'all' | SquadKey>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [coachDrawerOpen, setCoachDrawerOpen] = useState<boolean>(false);

  // Optional Family PIN unlock state (active only if Coach turned on requireFamilyPinForFaces)
  const [familyPinInput, setFamilyPinInput] = useState<string>('');
  const [familyPinUnlocked, setFamilyPinUnlocked] = useState<boolean>(false);
  const [familyPinError, setFamilyPinError] = useState<string | null>(null);

  const copy = TRADING_CARDS_COPY[lang];

  // Hydrate latest trading cards roster + compressed images from Apps Script SiteState on mount
  useEffect(() => {
    let active = true;
    void fetchTradingCardsFromCloud().then(({ roster: cloudRoster, images: cloudImages }) => {
      if (!active) return;
      setRoster(cloudRoster);
      setImages(cloudImages);
    });
    return () => {
      active = false;
    };
  }, []);

  // Only show cards Coach has marked visible on the public site (FERPA / MediaConsent control)
  const visibleCards = useMemo(
    () => roster.cards.filter((c) => c.visible),
    [roster.cards]
  );

  const maxCardCode = useMemo(
    () =>
      String(roster.cards.reduce((max, c) => Math.max(max, c.cardNumber), 31)).padStart(2, '0'),
    [roster.cards]
  );

  const searchPlaceholderText = copy.searchPlaceholder(maxCardCode);

  // Live counts per squad based on currently visible cards
  const squadCounts = useMemo(() => {
    const counts: Record<SquadKey, number> = {
      red: 0,
      blue: 0,
      orange: 0,
      green: 0,
      black: 0,
    };
    for (const c of visibleCards) {
      counts[c.squad] += 1;
    }
    return counts;
  }, [visibleCards]);

  // Apply squad filter + instant search (Name, Card Number 01-26, Squad Code R1..BLK6, Grade)
  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleCards.filter((card) => {
      if (selectedSquad !== 'all' && card.squad !== selectedSquad) return false;
      if (!q) return true;

      const squadMeta = getSquadMeta(card.squad, roster.orangeLabelMode);
      const roleMeta = getUnitRoleMeta(card.unitRole);
      const gradeEn = card.grade.toLowerCase();
      const gradeEs = formatGradeLabel(card.grade, 'es').toLowerCase();
      const haystack = [
        formatFerpaSafeDisplayName(card.displayName),
        card.cardCode,
        `#${card.cardCode}`,
        String(card.cardNumber),
        card.squadCode,
        squadMeta.labelEn,
        squadMeta.labelEs,
        gradeEn,
        gradeEs,
        roleMeta ? `${roleMeta.shortEn} ${roleMeta.shortEs} ${roleMeta.fullEn} ${roleMeta.fullEs}` : '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [visibleCards, selectedSquad, searchQuery, roster.orangeLabelMode]);

  const lockedByFamilyPin = roster.requireFamilyPinForFaces && !familyPinUnlocked;

  const handleFamilyPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = familyPinInput.trim().toUpperCase();
    if (VALID_FAMILY_PINS.has(cleaned)) {
      setFamilyPinUnlocked(true);
      setFamilyPinError(null);
      setFamilyPinInput('');
    } else {
      setFamilyPinError(copy.pinGateError);
    }
  };

  const handleOpenLightbox = (card: TradingCardSlot) => {
    const idx = filteredCards.findIndex((c) => c.cardNumber === card.cardNumber);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  return (
    <div className="space-y-5">
      {/* HEADER & PROGRAM CALLOUT */}
      <section className="rounded-2xl bg-[#172554] text-white border border-[#1e3a8a] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-athletic font-black text-2xl sm:text-3xl tracking-tight text-white text-balance leading-tight">
              {copy.pageTitle}
            </h1>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              {copy.pageSubtitle}
            </p>
            {activeTeam === 'girls' && (
              <p className="text-xs text-sky-200 pt-1">
                {copy.girlsBannerNote(visibleCards.length, maxCardCode)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCoachDrawerOpen(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white/12 hover:bg-white/22 border border-white/25 text-white text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <Settings2 className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
            <span>{copy.coachSetupBtn}</span>
          </button>
        </div>

        {/* Squad Filter Buttons + Instant Search Bar */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-col gap-3">
          {/* Squad Filter Bar */}
          <div
            role="group"
            aria-label={copy.squadLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              aria-pressed={selectedSquad === 'all'}
              onClick={() => setSelectedSquad('all')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors whitespace-nowrap tabular-nums ${
                selectedSquad === 'all'
                  ? 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-xs'
                  : 'bg-white/10 text-blue-100 border-white/15 hover:bg-white/20'
              }`}
            >
              {copy.allFilter} ({visibleCards.length})
            </button>

            {SQUAD_ORDER.map((sq) => {
              const meta = getSquadMeta(sq, roster.orangeLabelMode);
              const isSelected = selectedSquad === sq;
              const label = lang === 'es' ? meta.shortEs : meta.shortEn;
              return (
                <button
                  key={sq}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSquad(sq)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors whitespace-nowrap tabular-nums ${
                    isSelected
                      ? meta.activeBtnClass
                      : 'bg-white/10 text-blue-100 border-white/15 hover:bg-white/20'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                    style={{ backgroundColor: meta.accentHex }}
                    aria-hidden="true"
                  />
                  <span>
                    {label} ({squadCounts[sq]})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input & Live Counter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholderText}
                aria-label={searchPlaceholderText}
                className="w-full min-h-[44px] pl-10 pr-12 py-2 rounded-xl bg-white text-slate-900 placeholder:text-slate-500 text-sm font-medium border border-white/20 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={copy.clearFiltersBtn}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-slate-900 flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="text-xs font-bold text-blue-200 tabular-nums whitespace-nowrap">
              {copy.showingCount(filteredCards.length, visibleCards.length)}
            </p>
          </div>
        </div>
      </section>

      {/* OPTIONAL FAMILY PIN PRIVACY GATE BAR (SHOWN ONLY IF COACH ENABLES IT) */}
      {roster.requireFamilyPinForFaces && (
        <section className="rounded-xl bg-white border border-amber-300 p-4 shadow-xs">
          {!familyPinUnlocked ? (
            <form
              onSubmit={handleFamilyPinSubmit}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-extrabold text-[#172554]">{copy.pinGateTitle}</h2>
                  <p className="text-xs text-slate-600 mt-0.5">{copy.pinGateSubtitle}</p>
                  {familyPinError && (
                    <p className="text-xs font-bold text-red-700 mt-1">{familyPinError}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="password"
                  inputMode="numeric"
                  value={familyPinInput}
                  onChange={(e) => setFamilyPinInput(e.target.value)}
                  placeholder={copy.pinGatePlaceholder}
                  aria-label={copy.pinGatePlaceholder}
                  className="w-40 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
                >
                  {copy.pinGateUnlockBtn}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-2">
                <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.pinGateUnlockedText}</span>
              </p>
              <button
                type="button"
                onClick={() => setFamilyPinUnlocked(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-extrabold text-slate-700"
              >
                {copy.pinGateLockBtn}
              </button>
            </div>
          )}
        </section>
      )}

      {/* RESPONSIVE 5:7 COLLECTOR CARD GRID (2 cols mobile, 3 tablet/iPad, 4-5 desktop) */}
      {filteredCards.length === 0 ? (
        <section className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-3">
          <h2 className="font-athletic font-black text-lg text-[#172554]">
            {copy.noMatchesTitle}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{copy.noMatchesBody}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedSquad('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-sm font-extrabold transition-colors"
          >
            {copy.clearFiltersBtn}
          </button>
        </section>
      ) : (
        <section
          aria-label={copy.pageTitle}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
        >
          {filteredCards.map((card) => (
            <TradingCardItem
              key={card.cardCode}
              card={card}
              uploadedDataUrl={images[card.cardCode]}
              orangeLabelMode={roster.orangeLabelMode}
              lang={lang}
              lockedByFamilyPin={lockedByFamilyPin}
              onOpenLightbox={handleOpenLightbox}
            />
          ))}
        </section>
      )}

      {/* FULL-SCREEN LIGHTBOX CAROUSEL */}
      {lightboxIndex !== null && filteredCards.length > 0 && (
        <TradingCardLightbox
          cards={filteredCards}
          activeIndex={lightboxIndex}
          images={images}
          orangeLabelMode={roster.orangeLabelMode}
          lang={lang}
          lockedByFamilyPin={lockedByFamilyPin}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* PIN-PROTECTED COACH CARD SETUP DRAWER */}
      <CoachCardsDrawer
        open={coachDrawerOpen}
        lang={lang}
        roster={roster}
        images={images}
        onClose={() => setCoachDrawerOpen(false)}
        onCommitState={(nextRoster, nextImages) => {
          setRoster(nextRoster);
          setImages(nextImages);
        }}
      />
    </div>
  );
};
