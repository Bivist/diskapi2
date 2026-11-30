import { Search, Building2, ChevronRight, X, Route, Sparkles, PanelLeftClose } from 'lucide-react';
import type { BuildingCategory, CampusBuilding } from '../map/campusData';
import type { LngLat, RouteResult } from '../routing/dijkstra';
import { CAMPUS_GOATS, type CampusGoat } from '../game/goatGame';
import { RoutePlannerPanel } from './RoutePlannerPanel';
import { GoatCollectionPanel } from './GoatCollectionPanel';

const CATEGORIES: BuildingCategory[] = [
  'Tümü',
  'Akademik',
  'Amfi',
  'İdari',
  'Sosyal',
  'Laboratuvar',
];

export type SidebarTab = 'buildings' | 'route' | 'goats';

interface SearchSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  buildings: CampusBuilding[];
  allBuildings: CampusBuilding[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: BuildingCategory;
  onCategoryChange: (cat: BuildingCategory) => void;
  selectedBuildingId: string | null;
  onSelectBuilding: (building: CampusBuilding) => void;
  isLoading: boolean;
  loadError: string | null;
  desktopOpen: boolean;
  onToggleDesktop: () => void;
  mobileSheet: SidebarTab | null;
  onMobileClose: () => void;
  // Yol tarifi özellikleri
  routeFromId: string;
  routeToId: string;
  onRouteFromChange: (id: string) => void;
  onRouteToChange: (id: string) => void;
  onRouteSwap: () => void;
  onClearRoute: () => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  gpsError: string | null;
  gpsCoord: LngLat | null;
  activeRoute: RouteResult | null;
  shareUrl: string | null;
  // Keçi oyunu özellikleri
  collectedGoatIds: string[];
  showGoatsOnMap: boolean;
  onToggleShowGoats: () => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  onFocusGoatOnMap: (goat: CampusGoat) => void;
  onSelectGoat: (goat: CampusGoat) => void;
  onResetGoatGame: () => void;
}

export function SearchSidebar({
  activeTab,
  onTabChange,
  buildings,
  allBuildings,
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  selectedBuildingId,
  onSelectBuilding,
  isLoading,
  loadError,
  desktopOpen,
  onToggleDesktop,
  mobileSheet,
  onMobileClose,
  routeFromId,
  routeToId,
  onRouteFromChange,
  onRouteToChange,
  onRouteSwap,
  onClearRoute,
  onRequestGps,
  gpsLoading,
  gpsError,
  gpsCoord,
  activeRoute,
  shareUrl,
  collectedGoatIds,
  showGoatsOnMap,
  onToggleShowGoats,
  soundMuted,
  onToggleSound,
  onFocusGoatOnMap,
  onSelectGoat,
  onResetGoatGame,
}: SearchSidebarProps) {
  const buildingsListContent = (
    <div className="flex h-full flex-col">
      {/* Arama alanı */}
      <div className="border-b border-white/10 p-4">
        <label htmlFor="campus-search" className="sr-only">
          Bina, amfi veya bölüm ara
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="campus-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Bina, amfi veya bölüm ara..."
            maxLength={80}
            className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#08152b] pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-400 focus:border-[#f5c518] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Aramayı temizle"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Kategori filtre butonları */}
        <div
          role="tablist"
          aria-label="Bina türü filtresi"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat)}
                className={`min-h-[36px] whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#f5c518] text-[#0c1e3a]'
                    : 'bg-[#132a4f] text-slate-200 hover:bg-[#1d3c6e]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sonuç listesi */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {isLoading && (
          <p className="px-2 py-6 text-center text-sm text-slate-300">
            Kampüs binaları yükleniyor...
          </p>
        )}

        {loadError && (
          <p role="alert" className="rounded-xl border border-red-400/30 bg-red-950/50 p-3 text-xs text-red-200">
            {loadError}
          </p>
        )}

        {!isLoading && !loadError && buildings.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-slate-300">
            Aramanızla eşleşen bina veya bölüm bulunamadı.
          </p>
        )}

        <ul className="divide-y divide-white/10" aria-label="Kampüs binaları">
          {buildings.map((building) => {
            const isSelected = building.id === selectedBuildingId;
            return (
              <li key={building.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBuilding(building);
                    onMobileClose();
                  }}
                  aria-current={isSelected ? 'location' : undefined}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#1d3c6e] text-white'
                      : 'text-slate-100 hover:bg-[#132a4f]/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Building2
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-[#f5c518]' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm font-semibold">{building.ad}</span>
                    </div>
                    <p className="mt-1 truncate pl-6 text-xs text-slate-300">
                      {building.tur} · {building.katSayisi} Kat · {building.bolumler.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[#f5c518]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  const routeContent = (
    <RoutePlannerPanel
      buildings={allBuildings}
      fromId={routeFromId}
      toId={routeToId}
      onFromChange={onRouteFromChange}
      onToChange={onRouteToChange}
      onSwap={onRouteSwap}
      onClearRoute={onClearRoute}
      onRequestGps={onRequestGps}
      gpsLoading={gpsLoading}
      gpsError={gpsError}
      gpsCoord={gpsCoord}
      activeRoute={activeRoute}
      shareUrl={shareUrl}
      onMobileCollapse={mobileSheet ? onMobileClose : undefined}
    />
  );

  const goatsContent = (
    <GoatCollectionPanel
      collectedIds={collectedGoatIds}
      showGoatsOnMap={showGoatsOnMap}
      onToggleShowGoats={onToggleShowGoats}
      soundMuted={soundMuted}
      onToggleSound={onToggleSound}
      onFocusGoatOnMap={(goat) => {
        onFocusGoatOnMap(goat);
        onMobileClose();
      }}
      onSelectGoat={(goat) => {
        onSelectGoat(goat);
        onMobileClose();
      }}
      onResetGame={onResetGoatGame}
    />
  );

  return (
    <>
      {/* Masaüstü Açılır-Kapanır Sol Panel */}
      <aside
        aria-label="Kampüs rehberi, yol tarifi ve keçi avı"
        aria-hidden={!desktopOpen}
        className={`hidden h-full shrink-0 overflow-hidden bg-[#0c1e3a] transition-[width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:flex ${
          desktopOpen
            ? 'w-[380px] border-r border-white/10 opacity-100'
            : 'pointer-events-none w-0 border-r-0 opacity-0'
        }`}
      >
        <div className="flex h-full w-[380px] shrink-0 flex-col">
          <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#08152b] p-2">
            <div
              role="tablist"
              aria-label="Panel sekmeleri"
              className="grid flex-1 grid-cols-3 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'buildings'}
                onClick={() => onTabChange('buildings')}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-bold transition-colors ${
                  activeTab === 'buildings'
                    ? 'bg-[#f5c518] text-[#0c1e3a]'
                    : 'text-slate-200 hover:bg-[#132a4f]'
                }`}
              >
                <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Binalar ({buildings.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'route'}
                onClick={() => onTabChange('route')}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-bold transition-colors ${
                  activeTab === 'route'
                    ? 'bg-[#f5c518] text-[#0c1e3a]'
                    : 'text-slate-200 hover:bg-[#132a4f]'
                }`}
              >
                <Route className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Yol Tarifi</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'goats'}
                onClick={() => onTabChange('goats')}
                className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-bold transition-colors ${
                  activeTab === 'goats'
                    ? 'bg-[#f5c518] text-[#0c1e3a]'
                    : 'text-slate-200 hover:bg-[#132a4f]'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono-num">
                  Keçiler ({collectedGoatIds.length}/{CAMPUS_GOATS.length})
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleDesktop}
              aria-label="Sol menüyü kapat"
              title="Sol menüyü gizle"
              className="flex min-h-[42px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition-colors hover:bg-[#132a4f] hover:text-[#f5c518]"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            {activeTab === 'buildings'
              ? buildingsListContent
              : activeTab === 'route'
                ? routeContent
                : goatsContent}
          </div>
        </div>
      </aside>

      {/* Mobil Alt Çekmece (Bina Arama, Yol Tarifi veya Keçi Avı) */}
      {mobileSheet && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-end bg-black/55 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={
            mobileSheet === 'buildings'
              ? 'Bina arama listesi'
              : mobileSheet === 'route'
                ? 'Yol tarifi planlayıcı'
                : 'Ankara keçisi avı koleksiyonu'
          }
        >
          <div className="flex max-h-[82vh] flex-col rounded-t-3xl border-t border-white/15 bg-[#0c1e3a] shadow-2xl">
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-white/20" aria-hidden="true" />
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-display text-sm font-bold text-[#faf6ec]">
                {mobileSheet === 'buildings'
                  ? `Bina ve Bölüm Rehberi (${buildings.length})`
                  : mobileSheet === 'route'
                    ? 'Nereden Nereye (Yol Tarifi)'
                    : `Keçi Koleksiyonu (${collectedGoatIds.length}/${CAMPUS_GOATS.length})`}
              </span>
              <button
                type="button"
                onClick={onMobileClose}
                aria-label="Paneli kapat"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-300 hover:bg-[#132a4f] hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              {mobileSheet === 'buildings'
                ? buildingsListContent
                : mobileSheet === 'route'
                  ? routeContent
                  : goatsContent}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
