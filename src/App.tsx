import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Check, Route, Share2, Sparkles, X } from 'lucide-react';
import {
  type BuildingCategory,
  type BuildingsDataset,
  type CampusBuilding,
} from './map/campusData';
import {
  CampusWalkwayGraph,
  type LngLat,
  type RouteResult,
  type WalkwayFeatureCollection,
} from './routing/dijkstra';
import { CampusMap } from './components/CampusMap';
import { SearchSidebar, type SidebarTab } from './components/SearchSidebar';
import { BuildingDrawer } from './components/BuildingDrawer';
import { KvkkModal } from './components/KvkkModal';
import { GPS_ORIGIN_ID } from './components/RoutePlannerPanel';
import { GoatEncounterModal } from './components/GoatEncounterModal';
import {
  CAMPUS_GOATS,
  loadCollectedGoatIds,
  playGoatSound,
  saveCollectedGoatIds,
  type CampusGoat,
} from './game/goatGame';
import {
  buildRouteShareUrl,
  copyTextToClipboard,
  parseRouteQueryParams,
} from './utils/routeShare';

interface PublicConfig {
  mapTilerKey: string;
  contactEmail: string;
}

export function App() {
  const [buildings, setBuildings] = useState<CampusBuilding[]>([]);
  const [buildingsLoading, setBuildingsLoading] = useState(true);
  const [buildingsError, setBuildingsError] = useState<string | null>(null);

  const [walkways, setWalkways] = useState<WalkwayFeatureCollection | null>(null);
  const [walkwayGraph, setWalkwayGraph] = useState<CampusWalkwayGraph | null>(null);

  const [publicConfig, setPublicConfig] = useState<PublicConfig>({
    mapTilerKey: import.meta.env.VITE_MAPTILER_KEY || '',
    contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'kampus-iletisim@ornek.edu.tr',
  });

  const [desktopTab, setDesktopTab] = useState<SidebarTab>('buildings');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSheet, setMobileSheet] = useState<SidebarTab | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<BuildingCategory>('Tümü');
  const [selectedBuilding, setSelectedBuilding] = useState<CampusBuilding | null>(null);

  // Yol tarifi durumu
  const [routeFromId, setRouteFromId] = useState('');
  const [routeToId, setRouteToId] = useState('');
  const [gpsCoord, setGpsCoord] = useState<LngLat | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [kvkkOpen, setKvkkOpen] = useState(false);
  const [showBuildingLabels, setShowBuildingLabels] = useState(true);
  const [mobileShareCopied, setMobileShareCopied] = useState(false);
  const urlHydratedRef = useRef(false);

  // Ankara Keçisi keşif oyunu durumu
  const [collectedGoatIds, setCollectedGoatIds] = useState<string[]>(() => loadCollectedGoatIds());
  const [showGoatsOnMap, setShowGoatsOnMap] = useState(true);
  const [soundMuted, setSoundMuted] = useState(false);
  const [selectedGoat, setSelectedGoat] = useState<CampusGoat | null>(null);
  const [justCollectedGoat, setJustCollectedGoat] = useState(false);
  const [focusZoneRequest, setFocusZoneRequest] = useState<{
    zoneId: string;
    token: number;
  } | null>(null);

  // Bina verisini, yürüyüş yolu ağını ve herkese açık yapılandırmayı yükle
  useEffect(() => {
    let active = true;

    fetch('/data/buildings.json')
      .then((res) => {
        if (!res.ok) throw new Error('Bina verisi yüklenemedi.');
        return res.json() as Promise<BuildingsDataset>;
      })
      .then((dataset) => {
        if (!active) return;
        const loadedBuildings = dataset.binalar || [];
        setBuildings(loadedBuildings);
        setBuildingsLoading(false);

        if (!urlHydratedRef.current) {
          const { fromId, toId } = parseRouteQueryParams(window.location.search, loadedBuildings);
          urlHydratedRef.current = true;
          if (fromId || toId) {
            if (fromId) setRouteFromId(fromId);
            if (toId) setRouteToId(toId);
            setDesktopTab('route');
            if (!fromId && toId && window.innerWidth < 1024) {
              setMobileSheet('route');
            }
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        urlHydratedRef.current = true;
        setBuildingsError(err instanceof Error ? err.message : 'Bina listesi alınamadı.');
        setBuildingsLoading(false);
      });

    fetch('/data/walkways.geojson')
      .then((res) => (res.ok ? (res.json() as Promise<WalkwayFeatureCollection>) : null))
      .then((geojson) => {
        if (!active || !geojson) return;
        setWalkways(geojson);
        setWalkwayGraph(CampusWalkwayGraph.fromGeoJSON(geojson));
      })
      .catch(() => {
        // Yürüyüş ağı yüklenemezse sessizce geç
      });

    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg: Partial<PublicConfig> | null) => {
        if (!active || !cfg) return;
        setPublicConfig((prev) => ({
          mapTilerKey: cfg.mapTilerKey ?? prev.mapTilerKey,
          contactEmail: cfg.contactEmail ?? prev.contactEmail,
        }));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredBuildings = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return buildings.filter((b) => {
      if (activeCategory !== 'Tümü' && b.tur !== activeCategory) return false;
      if (!q) return true;
      const inName = b.ad.toLocaleLowerCase('tr-TR').includes(q);
      const inDesc = b.aciklama.toLocaleLowerCase('tr-TR').includes(q);
      const inDept = b.bolumler.some((d) => d.toLocaleLowerCase('tr-TR').includes(q));
      return inName || inDesc || inDept;
    });
  }, [buildings, searchQuery, activeCategory]);

  const handleRequestGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Tarayıcınız konum servisini desteklemiyor.');
      return;
    }
    setGpsError(null);
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoord([pos.coords.longitude, pos.coords.latitude]);
        setRouteFromId(GPS_ORIGIN_ID);
        setGpsLoading(false);
      },
      () => {
        setGpsError('Konum izni alınamadı. Lütfen başlangıç binasını listeden seçin.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  const handleRouteFromChange = useCallback(
    (id: string) => {
      setRouteFromId(id);
      if (id === GPS_ORIGIN_ID && !gpsCoord) {
        handleRequestGps();
      }
    },
    [gpsCoord, handleRequestGps]
  );

  const handleRouteSwap = useCallback(() => {
    if (routeFromId === GPS_ORIGIN_ID) {
      setRouteFromId(routeToId);
      setRouteToId('');
      return;
    }
    setRouteFromId(routeToId);
    setRouteToId(routeFromId);
  }, [routeFromId, routeToId]);

  const handleClearRoute = useCallback(() => {
    setRouteFromId('');
    setRouteToId('');
    setGpsError(null);
  }, []);

  const handleStartRouteToHere = useCallback((building: CampusBuilding) => {
    setRouteToId(building.id);
    setSelectedBuilding(null);
    setDesktopTab('route');
    if (window.innerWidth < 1024) {
      setMobileSheet('route');
    }
  }, []);

  // Aktif Dijkstra rotasını hesapla
  const activeRoute: RouteResult | null = useMemo(() => {
    if (!walkwayGraph || !routeFromId || !routeToId) return null;
    if (routeFromId === routeToId && routeFromId !== GPS_ORIGIN_ID) return null;

    const toBuilding = buildings.find((b) => b.id === routeToId);
    if (!toBuilding) return null;

    let originCoord: LngLat | null = null;
    if (routeFromId === GPS_ORIGIN_ID) {
      originCoord = gpsCoord;
    } else {
      const fromBuilding = buildings.find((b) => b.id === routeFromId);
      originCoord = fromBuilding?.girisKoordinat ?? null;
    }
    if (!originCoord) return null;

    return walkwayGraph.shortestPath(originCoord, toBuilding.girisKoordinat);
  }, [walkwayGraph, routeFromId, routeToId, buildings, gpsCoord]);

  const userOriginForMap =
    routeFromId === GPS_ORIGIN_ID && activeRoute && activeRoute.nearestStartDistanceMeters <= 1000
      ? gpsCoord
      : null;

  const shareUrl = useMemo(
    () => buildRouteShareUrl(routeFromId, routeToId, GPS_ORIGIN_ID),
    [routeFromId, routeToId]
  );

  // Aktif rota seçimi değiştikçe URL sorgu parametrelerini senkronize et
  useEffect(() => {
    if (!urlHydratedRef.current) return;

    const params = new URLSearchParams(window.location.search);
    if (routeFromId && routeFromId !== GPS_ORIGIN_ID && routeFromId !== routeToId) {
      params.set('from', routeFromId);
    } else {
      params.delete('from');
    }

    if (routeToId) {
      params.set('to', routeToId);
    } else {
      params.delete('to');
    }

    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [routeFromId, routeToId]);

  useEffect(() => {
    setMobileShareCopied(false);
  }, [shareUrl]);

  const handleMobileShare = useCallback(async () => {
    if (!shareUrl) return;
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setMobileShareCopied(true);
      window.setTimeout(() => setMobileShareCopied(false), 2400);
    } else {
      setMobileSheet('route');
    }
  }, [shareUrl]);

  const handleSelectGoat = useCallback((goat: CampusGoat) => {
    setSelectedBuilding(null);
    setJustCollectedGoat(false);
    setSelectedGoat(goat);
  }, []);

  const handleCollectGoat = useCallback(
    (goat: CampusGoat) => {
      setCollectedGoatIds((prev) => {
        if (prev.includes(goat.id)) return prev;
        const next = [...prev, goat.id];
        saveCollectedGoatIds(next);
        playGoatSound(next.length === CAMPUS_GOATS.length ? 'victory' : 'catch', soundMuted);
        return next;
      });
      setJustCollectedGoat(true);
    },
    [soundMuted]
  );

  const handleFocusGoatOnMap = useCallback((goat: CampusGoat) => {
    setShowGoatsOnMap(true);
    setSelectedGoat(null);
    setSelectedBuilding(null);
    setFocusZoneRequest({ zoneId: goat.zoneId, token: Date.now() });
  }, []);

  const handleResetGoatGame = useCallback(() => {
    setCollectedGoatIds([]);
    saveCollectedGoatIds([]);
    setJustCollectedGoat(false);
    setSelectedGoat(null);
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0c1e3a]">
      {/* Üst Gezinti Çubuğu */}
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0c1e3a] px-4 lg:gap-8 lg:px-6">
        <a
          href="/"
          className="font-display text-base font-bold tracking-tight text-[#faf6ec] whitespace-nowrap shrink-0 sm:text-lg"
        >
          Dışkapı <span className="text-[#f5c518]">Kampüs</span>
        </a>

        <span className="hidden text-xs font-medium text-slate-300 md:inline truncate">
          Ankara Üniversitesi Ziraat Fakültesi
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setKvkkOpen(true)}
            className="min-h-[40px] rounded-lg px-3 text-xs font-medium text-slate-200 hover:bg-[#132a4f] hover:text-[#f5c518] whitespace-nowrap shrink-0"
          >
            Bilgi &amp; KVKK
          </button>
        </div>
      </header>

      {/* Ana Çalışma Alanı */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <SearchSidebar
          activeTab={desktopTab}
          onTabChange={setDesktopTab}
          buildings={filteredBuildings}
          allBuildings={buildings}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          selectedBuildingId={selectedBuilding?.id ?? null}
          onSelectBuilding={(b) => setSelectedBuilding(b)}
          isLoading={buildingsLoading}
          loadError={buildingsError}
          desktopOpen={desktopSidebarOpen}
          onToggleDesktop={() => setDesktopSidebarOpen((prev) => !prev)}
          mobileSheet={mobileSheet}
          onMobileClose={() => setMobileSheet(null)}
          routeFromId={routeFromId}
          routeToId={routeToId}
          onRouteFromChange={handleRouteFromChange}
          onRouteToChange={setRouteToId}
          onRouteSwap={handleRouteSwap}
          onClearRoute={handleClearRoute}
          onRequestGps={handleRequestGps}
          gpsLoading={gpsLoading}
          gpsError={gpsError}
          gpsCoord={gpsCoord}
          activeRoute={activeRoute}
          shareUrl={shareUrl}
          collectedGoatIds={collectedGoatIds}
          showGoatsOnMap={showGoatsOnMap}
          onToggleShowGoats={() => setShowGoatsOnMap((prev) => !prev)}
          soundMuted={soundMuted}
          onToggleSound={() => setSoundMuted((prev) => !prev)}
          onFocusGoatOnMap={handleFocusGoatOnMap}
          onSelectGoat={handleSelectGoat}
          onResetGoatGame={handleResetGoatGame}
        />

        <main className="relative min-w-0 flex-1">
          <CampusMap
            buildings={filteredBuildings}
            selectedBuildingId={selectedBuilding?.id ?? null}
            onSelectBuilding={(b) => {
              setSelectedGoat(null);
              setSelectedBuilding(b);
            }}
            walkways={walkways}
            activeRoute={activeRoute}
            userOriginCoord={userOriginForMap}
            mapTilerKey={publicConfig.mapTilerKey}
            showBuildingLabels={showBuildingLabels}
            onToggleBuildingLabels={() => setShowBuildingLabels((prev) => !prev)}
            goats={CAMPUS_GOATS}
            collectedGoatIds={collectedGoatIds}
            showGoatsOnMap={showGoatsOnMap}
            onToggleShowGoats={() => setShowGoatsOnMap((prev) => !prev)}
            onSelectGoat={handleSelectGoat}
            focusZoneRequest={focusZoneRequest}
            sidebarOpen={desktopSidebarOpen}
            onOpenSidebar={() => setDesktopSidebarOpen(true)}
          />

          {/* Mobil: Aktif rota özeti kartı (haritayı kapatmadan alt çubuğun üstünde durur) */}
          {activeRoute && !mobileSheet && !selectedBuilding && (
            <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2 rounded-2xl border border-[#f5c518]/40 bg-[#0c1e3a]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSheet('route')}
                className="min-w-0 flex-1 text-left"
              >
                <p className="font-display text-sm font-bold text-[#f5c518] font-mono-num">
                  {activeRoute.distanceMeters} m · ~{activeRoute.estimatedWalkMinutes} dk yürüyüş
                </p>
                <p className="truncate text-xs text-slate-200">
                  {mobileShareCopied
                    ? 'Rota bağlantısı kopyalandı!'
                    : 'Adımları görmek için dokunun'}
                </p>
              </button>
              {shareUrl && (
                <button
                  type="button"
                  onClick={handleMobileShare}
                  aria-label="Rota bağlantısını paylaş"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#132a4f] text-[#f5c518] hover:bg-[#1d3c6e]"
                >
                  {mobileShareCopied ? (
                    <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleClearRoute}
                aria-label="Rotayı temizle"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-300 hover:bg-[#132a4f] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </main>

        {selectedBuilding && (
          <BuildingDrawer
            building={selectedBuilding}
            onClose={() => setSelectedBuilding(null)}
            onStartRouteToHere={handleStartRouteToHere}
          />
        )}
      </div>

      {/* Mobil Alt Başparmak Gezinme Çubuğu (Kompakt, < %10 ekran yüksekliği) */}
      <nav
        aria-label="Mobil hızlı işlemler"
        className="z-20 grid h-14 shrink-0 grid-cols-3 border-t border-white/15 bg-[#0c1e3a] lg:hidden"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedBuilding(null);
            setSelectedGoat(null);
            setMobileSheet(mobileSheet === 'buildings' ? null : 'buildings');
          }}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 text-xs font-bold transition-colors ${
            mobileSheet === 'buildings'
              ? 'bg-[#132a4f] text-[#f5c518]'
              : 'text-[#faf6ec] hover:bg-[#132a4f]/70'
          }`}
        >
          <Building2 className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
          <span>Bina Ara</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedBuilding(null);
            setSelectedGoat(null);
            setMobileSheet(mobileSheet === 'route' ? null : 'route');
          }}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 border-l border-white/10 text-xs font-bold transition-colors ${
            mobileSheet === 'route'
              ? 'bg-[#132a4f] text-[#f5c518]'
              : 'text-[#faf6ec] hover:bg-[#132a4f]/70'
          }`}
        >
          <Route className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
          <span>Yol Tarifi</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedBuilding(null);
            setSelectedGoat(null);
            setMobileSheet(mobileSheet === 'goats' ? null : 'goats');
          }}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 border-l border-white/10 text-xs font-bold transition-colors ${
            mobileSheet === 'goats'
              ? 'bg-[#132a4f] text-[#f5c518]'
              : 'text-[#faf6ec] hover:bg-[#132a4f]/70'
          }`}
        >
          <Sparkles className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
          <span className="font-mono-num">
            Keçiler {collectedGoatIds.length}/{CAMPUS_GOATS.length}
          </span>
        </button>
      </nav>

      {selectedGoat && (
        <GoatEncounterModal
          goat={selectedGoat}
          isCollected={collectedGoatIds.includes(selectedGoat.id)}
          justCollected={justCollectedGoat}
          totalCollected={collectedGoatIds.length}
          totalGoats={CAMPUS_GOATS.length}
          onCollect={handleCollectGoat}
          onClose={() => {
            setSelectedGoat(null);
            setJustCollectedGoat(false);
          }}
          onOpenCollection={() => {
            setSelectedGoat(null);
            setJustCollectedGoat(false);
            setDesktopTab('goats');
            if (window.innerWidth < 1024) {
              setMobileSheet('goats');
            }
          }}
        />
      )}

      {kvkkOpen && (
        <KvkkModal
          contactEmail={publicConfig.contactEmail}
          onClose={() => setKvkkOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
