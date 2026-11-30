import { useEffect, useRef, useState } from 'react';
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

setWorkerUrl(maplibreWorkerUrl);

import {
  Compass,
  Layers,
  AlertTriangle,
  RotateCcw,
  Eye,
  EyeOff,
  PanelLeftOpen,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import {
  CAMPUS_BOUNDS,
  CAMPUS_LOOK_AT,
  CAMPUS_ZONES,
  MAX_PAN_BOUNDS,
  campusBuildingsGeoJSON,
  campusKoprualtiGeoJSON,
  campusMaskGeoJSON,
  campusSinirGeoJSON,
  campusZoneLabelsGeoJSON,
  getMultiZoneBounds,
  isPointInActiveZones,
  type CampusBuilding,
} from '../map/campusData';
import { buildCampusMapStyle, type TileProvider } from '../map/campusStyle';
import type { LngLat, RouteResult, WalkwayFeatureCollection } from '../routing/dijkstra';
import type { CampusGoat } from '../game/goatGame';

interface CampusMapProps {
  buildings: CampusBuilding[];
  selectedBuildingId: string | null;
  onSelectBuilding: (building: CampusBuilding) => void;
  walkways: WalkwayFeatureCollection | null;
  activeRoute: RouteResult | null;
  userOriginCoord?: LngLat | null;
  mapTilerKey?: string;
  showBuildingLabels: boolean;
  onToggleBuildingLabels: () => void;
  goats: CampusGoat[];
  collectedGoatIds: string[];
  showGoatsOnMap: boolean;
  onToggleShowGoats: () => void;
  onSelectGoat: (goat: CampusGoat) => void;
  focusZoneRequest?: { zoneId: string; token: number } | null;
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
}

const ZONE_CAMERA_ANGLES: Record<string, { bearing: number; pitch: number }> = {
  'diskapi-meteo': { bearing: 8, pitch: 46 },
  tys: { bearing: -14, pitch: 46 },
  gsf: { bearing: 22, pitch: 48 },
  vet: { bearing: -20, pitch: 46 },
  koprualti: { bearing: -18, pitch: 48 },
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getZoneCameraPose(
  zoneIds: string[],
  is3D: boolean
): { bearing: number; pitch: number } {
  if (zoneIds.length === 0) {
    return {
      bearing: CAMPUS_LOOK_AT.bearing,
      pitch: is3D ? CAMPUS_LOOK_AT.pitch : 0,
    };
  }
  if (zoneIds.length === 1) {
    const preset = ZONE_CAMERA_ANGLES[zoneIds[0]];
    if (preset) {
      return {
        bearing: preset.bearing,
        pitch: is3D ? preset.pitch : 0,
      };
    }
  }
  let sumBearing = 0;
  let count = 0;
  for (const id of zoneIds) {
    const preset = ZONE_CAMERA_ANGLES[id];
    if (preset) {
      sumBearing += preset.bearing;
      count += 1;
    }
  }
  return {
    bearing: count > 0 ? Math.round(sumBearing / count) : CAMPUS_LOOK_AT.bearing,
    pitch: is3D ? 45 : 0,
  };
}

function buildActiveRouteGeoJSON(
  route: RouteResult | null,
  originCoord?: LngLat | null
): Parameters<GeoJSONSource['setData']>[0] {
  const coords = route?.coordinates ?? [];
  const fullCoords: LngLat[] =
    originCoord && coords.length > 0 ? [originCoord, ...coords] : coords;

  return {
    type: 'FeatureCollection',
    features:
      fullCoords.length >= 2
        ? [
            {
              type: 'Feature',
              properties: {
                distanceMeters: route?.distanceMeters ?? 0,
                estimatedWalkMinutes: route?.estimatedWalkMinutes ?? 0,
              },
              geometry: {
                type: 'LineString',
                coordinates: fullCoords,
              },
            },
          ]
        : [],
  };
}

export function CampusMap({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
  walkways,
  activeRoute,
  userOriginCoord,
  mapTilerKey,
  showBuildingLabels,
  onToggleBuildingLabels,
  goats,
  collectedGoatIds,
  showGoatsOnMap,
  onToggleShowGoats,
  onSelectGoat,
  focusZoneRequest,
  sidebarOpen,
  onOpenSidebar,
}: CampusMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const routeMarkersRef = useRef<Marker[]>([]);
  const goatMarkersRef = useRef<Marker[]>([]);

  const buildingsRef = useRef<CampusBuilding[]>(buildings);
  const walkwaysRef = useRef<WalkwayFeatureCollection | null>(walkways);
  const activeRouteRef = useRef<RouteResult | null>(activeRoute);
  const userOriginRef = useRef<LngLat | null | undefined>(userOriginCoord);
  const onSelectRef = useRef(onSelectBuilding);
  const onSelectGoatRef = useRef(onSelectGoat);
  const selectedZoneIdsRef = useRef<string[]>([]);
  const focusTriggerRef = useRef(0);
  const prevBuildingIdRef = useRef<string | null>(selectedBuildingId);
  const prevRouteRef = useRef<RouteResult | null>(activeRoute);

  const [is3D, setIs3D] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [selectedZoneIds, setSelectedZoneIds] = useState<string[]>([]);
  const [focusTick, setFocusTick] = useState(0);
  const [goatsZoomVisible, setGoatsZoomVisible] = useState(false);
  const [hardGoatsZoomVisible, setHardGoatsZoomVisible] = useState(false);
  const [provider, setProvider] = useState<TileProvider>(
    mapTilerKey && mapTilerKey.trim() ? 'maptiler' : 'openfreemap'
  );
  const [mapNotice, setMapNotice] = useState<string | null>(null);
  const [webglLost, setWebglLost] = useState(false);

  buildingsRef.current = buildings;
  walkwaysRef.current = walkways;
  activeRouteRef.current = activeRoute;
  userOriginRef.current = userOriginCoord;
  onSelectRef.current = onSelectBuilding;
  onSelectGoatRef.current = onSelectGoat;
  selectedZoneIdsRef.current = selectedZoneIds;

  const ensureRouteSourceAndLayers = (map: MapLibreMap) => {
    if (!map.getSource('active-route')) {
      map.addSource('active-route', {
        type: 'geojson',
        data: buildActiveRouteGeoJSON(activeRouteRef.current, userOriginRef.current),
      });
    }

    if (!map.getLayer('active-route-casing')) {
      map.addLayer({
        id: 'active-route-casing',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#0E2148',
          'line-width': 9,
          'line-opacity': 0.95,
        },
      });
    }

    if (!map.getLayer('active-route-line')) {
      map.addLayer({
        id: 'active-route-line',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffcf5c',
          'line-width': 5,
        },
      });
    }

    if (!map.getLayer('active-route-dashes')) {
      map.addLayer({
        id: 'active-route-dashes',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#faf6ec',
          'line-width': 2,
          'line-dasharray': [1.2, 2.2],
          'line-opacity': 0.9,
        },
      });
    }
  };

  // Harita başlatma
  useEffect(() => {
    if (!containerRef.current) return;

    const initialProvider: TileProvider =
      mapTilerKey && mapTilerKey.trim() ? 'maptiler' : 'openfreemap';
    setProvider(initialProvider);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: buildCampusMapStyle(initialProvider, mapTilerKey),
      bounds: CAMPUS_BOUNDS,
      fitBoundsOptions: {
        padding: { top: 68, bottom: 56, left: 40, right: 40 },
        pitch: prefersReducedMotion ? 0 : CAMPUS_LOOK_AT.pitch,
        bearing: CAMPUS_LOOK_AT.bearing,
      },
      maxBounds: MAX_PAN_BOUNDS,
      minZoom: 13.5,
      maxZoom: 19,
      attributionControl: false,
    });

    mapRef.current = map;

    map.addControl(new AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right');

    const ensureCustomLayers = () => {
      if (!map.getSource('campus-walkways')) {
        map.addSource('campus-walkways', {
          type: 'geojson',
          data: (walkwaysRef.current ?? {
            type: 'FeatureCollection',
            features: [],
          }) as unknown as Parameters<GeoJSONSource['setData']>[0],
        });
      }

      if (!map.getLayer('campus-walkways-line')) {
        map.addLayer(
          {
            id: 'campus-walkways-line',
            type: 'line',
            source: 'campus-walkways',
            layout: {
              'line-cap': 'round',
              'line-join': 'round',
            },
            paint: {
              'line-color': '#8aa67a',
              'line-width': 2.5,
              'line-dasharray': [2, 2],
              'line-opacity': 0.85,
            },
          },
          map.getLayer('maske-layer') ? 'maske-layer' : undefined
        );
      }

      ensureRouteSourceAndLayers(map);

      if (!map.getSource('campus-buildings')) {
        const visibleBuildings = buildingsRef.current.filter((b) =>
          isPointInActiveZones(b.koordinat, selectedZoneIdsRef.current)
        );
        map.addSource('campus-buildings', {
          type: 'geojson',
          data: campusBuildingsGeoJSON(visibleBuildings, null) as unknown as Parameters<
            GeoJSONSource['setData']
          >[0],
        });
      }

      if (!map.getLayer('campus-buildings-3d')) {
        map.addLayer({
          id: 'campus-buildings-3d',
          type: 'fill-extrusion',
          source: 'campus-buildings',
          paint: {
            'fill-extrusion-color': [
              'case',
              ['boolean', ['get', 'selected'], false],
              '#ffcf5c',
              '#faf4e6',
            ],
            'fill-extrusion-height': ['get', 'yukseklik'],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 0.96,
          },
        });
      }

      if (!map.getLayer('campus-buildings-outline')) {
        map.addLayer({
          id: 'campus-buildings-outline',
          type: 'line',
          source: 'campus-buildings',
          paint: {
            'line-color': [
              'case',
              ['boolean', ['get', 'selected'], false],
              '#0E2148',
              '#b8ab92',
            ],
            'line-width': [
              'case',
              ['boolean', ['get', 'selected'], false],
              2.5,
              1.2,
            ],
          },
        });
      }
    };

    map.on('style.load', () => {
      ensureCustomLayers();
    });

    map.on('click', 'campus-buildings-3d', (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      const clickedId = feature?.properties?.id as string | undefined;
      if (!clickedId) return;
      const found = buildingsRef.current.find((b) => b.id === clickedId);
      if (found) onSelectRef.current(found);
    });

    map.on('mouseenter', 'campus-buildings-3d', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'campus-buildings-3d', () => {
      map.getCanvas().style.cursor = '';
    });

    let switchedToFallback = false;
    map.on('error', (event: { error?: { message?: string; status?: number } }) => {
      const errMsg = String(event?.error?.message || '');
      const status = event?.error?.status;

      if (
        initialProvider === 'maptiler' &&
        !switchedToFallback &&
        (status === 401 || status === 402 || status === 403 || status === 429 || errMsg.includes('maptiler'))
      ) {
        switchedToFallback = true;
        setProvider('openfreemap');
        setMapNotice(
          'MapTiler kotası veya anahtar kısıtı nedeniyle harita otomatik olarak açık kaynak OpenFreeMap katmanına geçirildi.'
        );
        map.setStyle(buildCampusMapStyle('openfreemap'));
      }
    });

    const canvas = map.getCanvas();
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglLost(true);
    };
    const handleContextRestored = () => {
      setWebglLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const updateZoomVisibility = () => {
      const z = map.getZoom();
      setGoatsZoomVisible((prev) => {
        const next = z >= 16.6;
        return prev === next ? prev : next;
      });
      setHardGoatsZoomVisible((prev) => {
        const next = z >= 17.6;
        return prev === next ? prev : next;
      });
    };

    map.on('zoom', updateZoomVisibility);
    map.once('load', updateZoomVisibility);

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(containerRef.current);

    if (prefersReducedMotion) {
      map.setPitch(0);
      setIs3D(false);
    }

    return () => {
      resizeObserver.disconnect();
      map.off('zoom', updateZoomVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      routeMarkersRef.current.forEach((m) => m.remove());
      routeMarkersRef.current = [];
      goatMarkersRef.current.forEach((m) => m.remove());
      goatMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [mapTilerKey]);

  // Yürüyüş yolu ağını güncelle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !walkways) return;
    const source = map.getSource('campus-walkways') as GeoJSONSource | undefined;
    if (source) {
      source.setData(walkways as unknown as Parameters<GeoJSONSource['setData']>[0]);
    }
  }, [walkways]);

  // Aktif yürüyüş rotasını GeoJSON source + layer üzerinde güncelle ve odakla
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    routeMarkersRef.current.forEach((m) => m.remove());
    routeMarkersRef.current = [];

    if (map.isStyleLoaded()) {
      ensureRouteSourceAndLayers(map);
    }

    const source = map.getSource('active-route') as GeoJSONSource | undefined;
    if (source) {
      source.setData(buildActiveRouteGeoJSON(activeRoute, userOriginCoord));
    }

    const coords = activeRoute?.coordinates ?? [];
    const fullCoords: LngLat[] =
      userOriginCoord && coords.length > 0 ? [userOriginCoord, ...coords] : coords;

    if (fullCoords.length >= 2) {
      const makePin = (label: string, bg: string, fg: string) => {
        const el = document.createElement('div');
        el.className =
          'flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0E2148] text-xs font-extrabold shadow-lg';
        el.style.backgroundColor = bg;
        el.style.color = fg;
        el.textContent = label;
        return el;
      };

      const startMarker = new Marker({ element: makePin('A', '#16a34a', '#ffffff') })
        .setLngLat(fullCoords[0])
        .addTo(map);
      const endMarker = new Marker({ element: makePin('B', '#ffcf5c', '#0E2148') })
        .setLngLat(fullCoords[fullCoords.length - 1])
        .addTo(map);
      routeMarkersRef.current = [startMarker, endMarker];

      const bounds = new LngLatBounds(fullCoords[0], fullCoords[0]);
      for (const pt of fullCoords) bounds.extend(pt);

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const routeCam = map.cameraForBounds(bounds, {
        padding: { top: 80, bottom: 140, left: 60, right: 60 },
        maxZoom: 17.4,
      });
      if (routeCam?.center) {
        map.flyTo({
          center: routeCam.center,
          zoom: Math.min(routeCam.zoom ?? 16.5, 17.4),
          pitch: is3D ? 52 : 0,
          curve: 1.55,
          minZoom: 14.4,
          duration: prefersReducedMotion ? 0 : 1200,
          essential: true,
          easing: easeInOutCubic,
        });
      } else {
        map.fitBounds(bounds, {
          padding: { top: 80, bottom: 140, left: 60, right: 60 },
          maxZoom: 17.4,
          duration: prefersReducedMotion ? 0 : 950,
        });
      }
    }
  }, [activeRoute, userOriginCoord, is3D]);

  // Seçili bina veya yeni aktif rota tetiklendiğinde gizli bölgedeyse tüm yerleşkeyi aç
  useEffect(() => {
    if (selectedBuildingId && selectedBuildingId !== prevBuildingIdRef.current) {
      const target = buildings.find((b) => b.id === selectedBuildingId);
      if (target && !isPointInActiveZones(target.koordinat, selectedZoneIdsRef.current)) {
        setSelectedZoneIds([]);
      }
    }
    prevBuildingIdRef.current = selectedBuildingId;
  }, [selectedBuildingId, buildings]);

  useEffect(() => {
    if (activeRoute && activeRoute !== prevRouteRef.current && selectedZoneIdsRef.current.length > 0) {
      setSelectedZoneIds([]);
    }
    prevRouteRef.current = activeRoute;
  }, [activeRoute]);

  // Seçilen bölgelere göre maskeyi, sınırları, Köprüaltı katmanını güncelle ve animasyonla odakla
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyZoneFilter = () => {
      const maskSrc = map.getSource('maske') as GeoJSONSource | undefined;
      if (maskSrc) {
        maskSrc.setData(
          campusMaskGeoJSON(selectedZoneIds) as unknown as Parameters<GeoJSONSource['setData']>[0]
        );
      }
      const sinirSrc = map.getSource('sinir') as GeoJSONSource | undefined;
      if (sinirSrc) {
        sinirSrc.setData(
          campusSinirGeoJSON(selectedZoneIds) as unknown as Parameters<GeoJSONSource['setData']>[0]
        );
      }
      const kopruSrc = map.getSource('koprualti') as GeoJSONSource | undefined;
      if (kopruSrc) {
        kopruSrc.setData(
          campusKoprualtiGeoJSON(selectedZoneIds) as unknown as Parameters<
            GeoJSONSource['setData']
          >[0]
        );
      }
      const labelSrc = map.getSource('zone-labels') as GeoJSONSource | undefined;
      if (labelSrc) {
        labelSrc.setData(
          campusZoneLabelsGeoJSON(selectedZoneIds) as unknown as Parameters<
            GeoJSONSource['setData']
          >[0]
        );
      }
      if (map.getLayer('maske-layer')) {
        map.setPaintProperty(
          'maske-layer',
          'fill-opacity',
          selectedZoneIds.length > 0 ? 0.97 : 0.92
        );
      }
    };

    if (map.isStyleLoaded()) {
      applyZoneFilter();
    } else {
      map.once('style.load', applyZoneFilter);
    }

    if (focusTick === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetBounds = getMultiZoneBounds(selectedZoneIds);
    const isAll = selectedZoneIds.length === 0;
    const { bearing, pitch } = getZoneCameraPose(selectedZoneIds, is3D);
    const padding = isAll
      ? { top: 64, bottom: 44, left: 32, right: 32 }
      : { top: 56, bottom: 24, left: 20, right: 20 };
    const maxZoom = isAll ? 16.1 : 18.5;

    const cam = map.cameraForBounds(targetBounds, {
      padding,
      maxZoom,
      bearing,
    });

    if (cam?.center) {
      const baseZoom = cam.zoom ?? (isAll ? 15.2 : 17.2);
      const pitchBoost = !isAll && is3D ? 0.55 : 0;
      const targetZoom = Math.min(baseZoom + pitchBoost, isAll ? 16.1 : 18.6);

      map.flyTo({
        center: cam.center,
        zoom: targetZoom,
        pitch,
        bearing,
        curve: 1.75,
        minZoom: isAll ? 14.1 : 14.6,
        duration: prefersReducedMotion ? 0 : 1550,
        essential: true,
        easing: easeInOutCubic,
      });
    } else {
      map.fitBounds(targetBounds, {
        padding,
        pitch,
        bearing,
        maxZoom,
        duration: prefersReducedMotion ? 0 : 1200,
        essential: true,
        easing: easeInOutCubic,
      });
    }
  }, [selectedZoneIds, focusTick, is3D]);

  // Bina verisi, seçili bina vurgusu ve bina adı etiket görünürlüğünü güncelle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const visibleBuildings = buildings.filter((b) =>
      isPointInActiveZones(b.koordinat, selectedZoneIds)
    );

    const source = map.getSource('campus-buildings') as GeoJSONSource | undefined;
    if (source) {
      source.setData(
        campusBuildingsGeoJSON(visibleBuildings, selectedBuildingId) as unknown as Parameters<
          GeoJSONSource['setData']
        >[0]
      );
    }

    markersRef.current.forEach((m) => m.remove());
    if (!showBuildingLabels) {
      markersRef.current = [];
      return;
    }

    markersRef.current = visibleBuildings.map((building) => {
      const isSelected = building.id === selectedBuildingId;
      const root = document.createElement('div');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${building.ad} (${building.tur}) detaylarını aç`);
      btn.className = [
        'group flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold shadow-md transition-transform focus-visible:outline-2 focus-visible:outline-[#ffcf5c]',
        isSelected
          ? 'bg-[#ffcf5c] text-[#0E2148] ring-2 ring-[#0E2148] scale-105 z-20'
          : 'bg-[#0E2148]/90 text-[#faf6ec] border border-white/20 hover:bg-[#132a4f] hover:scale-105',
      ].join(' ');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'max-w-[130px] truncate';
      labelSpan.textContent = building.ad.split('(')[0].trim();
      btn.appendChild(labelSpan);

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectRef.current(building);
      });

      root.appendChild(btn);

      return new Marker({ element: root, anchor: 'bottom' })
        .setLngLat(building.koordinat)
        .addTo(map);
    });
  }, [buildings, selectedBuildingId, showBuildingLabels, selectedZoneIds]);

  // Seçilen binaya kamerayı odakla
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedBuildingId) return;
    const selected = buildings.find((b) => b.id === selectedBuildingId);
    if (!selected) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.flyTo({
      center: selected.koordinat,
      zoom: Math.max(map.getZoom(), 17.2),
      pitch: is3D ? 56 : 0,
      curve: 1.55,
      duration: prefersReducedMotion ? 0 : 1150,
      essential: true,
      easing: easeInOutCubic,
    });
  }, [selectedBuildingId, buildings, is3D]);

  // Keşfedilebilir kampüs keçisi işaretçilerini güncelle
  // Not: MapLibre Marker kök elemanında CSS position/transform olmamalıdır; aksi halde sol üstte sabit kalır.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    goatMarkersRef.current.forEach((m) => m.remove());
    if (!showGoatsOnMap) {
      goatMarkersRef.current = [];
      return;
    }

    const collectedSet = new Set(collectedGoatIds);
    const visibleGoats = goats.filter(
      (goat) =>
        selectedZoneIds.length === 0 ||
        selectedZoneIds.includes(goat.zoneId) ||
        isPointInActiveZones(goat.koordinat, selectedZoneIds)
    );

    goatMarkersRef.current = visibleGoats.map((goat) => {
      const isCollected = collectedSet.has(goat.id);
      const isUltraHard = Boolean(goat.cokZor || (goat.minZoom ?? 0) >= 17.5);
      const zoomVisible = isUltraHard ? hardGoatsZoomVisible : goatsZoomVisible;

      // MapLibre'nin konumlandıracağı temiz kök düğüm
      const root = document.createElement('div');

      // Dokunma alanı korunurken görsel rozet küçük ve çevreye kamufle tutulur
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute(
        'aria-label',
        isCollected
          ? `${goat.ad} (Toplandı) keçi kartını aç`
          : `${goat.zoneName} bölgesindeki gizli keçiyi incele`
      );

      if (!isCollected && !zoomVisible) {
        btn.className =
          'pointer-events-none flex h-8 w-8 items-center justify-center opacity-0 transition-opacity duration-200';
      } else if (isCollected) {
        btn.className =
          'relative flex h-10 w-10 cursor-pointer items-center justify-center bg-transparent transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#ffcf5c]';
      } else if (isUltraHard) {
        btn.className =
          'group relative flex h-8 w-8 cursor-pointer items-center justify-center bg-transparent transition-all duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#ffcf5c]';
      } else {
        btn.className =
          'group relative flex h-9 w-9 cursor-pointer items-center justify-center bg-transparent transition-all duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#ffcf5c]';
      }

      const visual = document.createElement('span');
      if (isCollected) {
        visual.className =
          'relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-emerald-400/90 bg-[#0E2148] shadow-md';
      } else if (isUltraHard) {
        visual.className =
          'relative flex h-3 w-3 items-center justify-center rounded-full border border-[#8aa67a]/25 bg-[#526e4b]/35 opacity-25 grayscale contrast-75 brightness-75 transition-all group-hover:opacity-90 group-hover:grayscale-0 group-hover:brightness-100 group-hover:border-[#ffcf5c]/75';
      } else {
        visual.className =
          'relative flex h-4 w-4 items-center justify-center rounded-full border border-[#8aa67a]/45 bg-[#526e4b]/45 opacity-40 grayscale contrast-75 brightness-75 transition-all group-hover:opacity-95 group-hover:grayscale-0 group-hover:brightness-100 group-hover:border-[#ffcf5c]/80';
      }

      const img = document.createElement('img');
      img.src = goat.image;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.className = 'h-full w-full rounded-full object-cover';
      visual.appendChild(img);

      if (isCollected) {
        const badge = document.createElement('span');
        badge.className =
          'absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#0E2148] bg-emerald-400 text-[9px] font-black text-[#0E2148]';
        badge.textContent = '✓';
        visual.appendChild(badge);
      }

      btn.appendChild(visual);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectGoatRef.current(goat);
      });

      root.appendChild(btn);

      return new Marker({ element: root, anchor: 'center' })
        .setLngLat(goat.koordinat)
        .addTo(map);
    });
  }, [goats, collectedGoatIds, showGoatsOnMap, goatsZoomVisible, hardGoatsZoomVisible, selectedZoneIds]);

  // Dışarıdan bölge odaklama isteği geldiğinde yalnızca o bölgeyi aç ve animasyonla kaydır
  useEffect(() => {
    if (!focusZoneRequest) return;
    focusTriggerRef.current += 1;
    setSelectedZoneIds(focusZoneRequest.zoneId === 'all' ? [] : [focusZoneRequest.zoneId]);
    setFocusTick(focusTriggerRef.current);
  }, [focusZoneRequest]);

  const handleToggle3D = () => {
    const map = mapRef.current;
    if (!map) return;
    const next = !is3D;
    setIs3D(next);
    map.easeTo({ pitch: next ? 48 : 0, duration: 350 });
  };

  const handleSelectAllZones = () => {
    focusTriggerRef.current += 1;
    setSelectedZoneIds([]);
    setFocusTick(focusTriggerRef.current);
  };

  const handleToggleZone = (zoneId: string) => {
    focusTriggerRef.current += 1;
    setSelectedZoneIds((prev) => {
      if (prev.length === 0) return [zoneId];
      if (prev.includes(zoneId)) {
        // Tüm harita yalnızca "Tüm Yerleşke" butonuna basınca açılır
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== zoneId);
      }
      return [...prev, zoneId];
    });
    setFocusTick(focusTriggerRef.current);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0E2148]">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="region"
        aria-label="Ankara Üniversitesi Dışkapı, TYS, GSF, Veteriner ve Köprüaltı yerleşkeleri 3 boyutlu haritası"
      />

      {/* Sol Menü Açma Butonu + Çoklu Yerleşke Odaklama Çubuğu */}
      <div
        role="group"
        aria-label="Menü ve yerleşke bölgeleri seçimi"
        className="pointer-events-auto absolute left-3 right-16 top-3 z-10 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Sol menüyü aç"
            className="hidden min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#ffcf5c]/60 bg-[#0E2148]/95 px-3 py-1.5 text-xs font-bold text-[#ffcf5c] shadow-md transition-colors hover:bg-[#132a4f] lg:inline-flex"
          >
            <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Menü</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSelectAllZones}
          aria-pressed={selectedZoneIds.length === 0}
          className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold shadow-md transition-colors ${
            selectedZoneIds.length === 0
              ? 'border-[#0E2148] bg-[#ffcf5c] text-[#0E2148]'
              : 'border-white/15 bg-[#0E2148]/90 text-[#faf6ec] hover:bg-[#132a4f]'
          }`}
        >
          Tüm Yerleşke
        </button>
        {CAMPUS_ZONES.map((zone) => {
          const active = selectedZoneIds.includes(zone.id);
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleToggleZone(zone.id)}
              aria-pressed={active}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-md transition-colors ${
                active
                  ? 'border-[#0E2148] bg-[#ffcf5c] text-[#0E2148]'
                  : 'border-white/15 bg-[#0E2148]/90 text-[#faf6ec] hover:bg-[#132a4f]'
              }`}
            >
              {zone.shortName}
            </button>
          );
        })}
      </div>

      {/* Sağ Alt Açılır-Kapanır Harita Araçları Menüsü (mobilde aktif rota kartıyla çakışmaz) */}
      <div
        className={`pointer-events-auto absolute right-3 z-10 flex flex-col items-end gap-2 lg:bottom-10 ${
          activeRoute ? 'bottom-22' : 'bottom-4'
        }`}
      >
        <div
          id="map-tools-drawer"
          aria-hidden={!toolsOpen}
          className={`flex origin-bottom-right flex-col gap-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            toolsOpen
              ? 'translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-2 scale-95 opacity-0'
          }`}
        >
          {toolsOpen && (
            <>
              <button
                type="button"
                onClick={onToggleBuildingLabels}
                aria-pressed={showBuildingLabels}
                aria-label={
                  showBuildingLabels
                    ? 'Haritadaki bina adlarını gizle'
                    : 'Haritadaki bina adlarını göster'
                }
                className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-lg transition-colors ${
                  showBuildingLabels
                    ? 'border-white/15 bg-[#0E2148]/95 text-[#faf6ec] hover:bg-[#132a4f]'
                    : 'border-[#ffcf5c]/45 bg-[#0E2148]/95 text-slate-300 hover:bg-[#132a4f] hover:text-white'
                }`}
              >
                {showBuildingLabels ? (
                  <Eye className="h-4 w-4 shrink-0 text-[#ffcf5c]" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <span>{showBuildingLabels ? 'Bina Adları Açık' : 'Bina Adları Kapalı'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleShowGoats}
                aria-pressed={showGoatsOnMap}
                aria-label={
                  showGoatsOnMap
                    ? 'Haritadaki keçileri gizle'
                    : 'Haritadaki keçileri göster'
                }
                className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-lg transition-colors ${
                  showGoatsOnMap
                    ? 'border-white/15 bg-[#0E2148]/95 text-[#faf6ec] hover:bg-[#132a4f]'
                    : 'border-[#ffcf5c]/45 bg-[#0E2148]/95 text-slate-300 hover:bg-[#132a4f] hover:text-white'
                }`}
              >
                <Sparkles
                  className={`h-4 w-4 shrink-0 ${
                    showGoatsOnMap ? 'text-[#ffcf5c]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{showGoatsOnMap ? 'Keçiler Açık' : 'Keçiler Kapalı'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggle3D}
                aria-pressed={is3D}
                aria-label={is3D ? '2 boyutlu görünüme geç' : '3 boyutlu görünüme geç'}
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#0E2148]/95 px-3.5 py-2 text-xs font-semibold text-[#faf6ec] shadow-lg transition-colors hover:bg-[#132a4f]"
              >
                <Layers className="h-4 w-4 shrink-0 text-[#ffcf5c]" aria-hidden="true" />
                <span>{is3D ? '3B Görünüm' : '2B Görünüm'}</span>
              </button>

              <button
                type="button"
                onClick={handleSelectAllZones}
                aria-label="Tüm kampüs bölgelerine odaklan"
                className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#0E2148]/95 px-3.5 py-2 text-xs font-semibold text-[#faf6ec] shadow-lg transition-colors hover:bg-[#132a4f]"
              >
                <RotateCcw className="h-4 w-4 shrink-0 text-[#ffcf5c]" aria-hidden="true" />
                <span>Tümüne Odaklan</span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setToolsOpen((prev) => !prev)}
          aria-expanded={toolsOpen}
          aria-controls="map-tools-drawer"
          aria-label={toolsOpen ? 'Harita araçlarını gizle' : 'Harita araçlarını aç'}
          className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-bold shadow-lg transition-colors ${
            toolsOpen
              ? 'border-[#ffcf5c]/60 bg-[#ffcf5c] text-[#0E2148]'
              : 'border-white/15 bg-[#0E2148]/95 text-[#faf6ec] hover:bg-[#132a4f]'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Harita Araçları</span>
          {toolsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Aktif harita katmanı göstergesi */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden items-center gap-2 rounded-lg bg-[#0E2148]/85 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur-sm lg:flex">
        <Compass className="h-3.5 w-3.5 text-[#ffcf5c]" aria-hidden="true" />
        <span>
          Katman: {provider === 'maptiler' ? 'MapTiler Vektör' : 'OpenFreeMap (Açık Kaynak)'}
        </span>
      </div>

      {/* Kota veya fallback bildirimi */}
      {mapNotice && (
        <div
          role="status"
          className="absolute left-3 right-16 top-14 z-20 flex items-start gap-2 rounded-xl border border-[#ffcf5c]/40 bg-[#0E2148]/95 px-3.5 py-2.5 text-xs text-slate-100 shadow-lg md:left-auto md:right-16 md:max-w-md"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ffcf5c]" aria-hidden="true" />
          <p>{mapNotice}</p>
        </div>
      )}

      {/* WebGL bağlamı kaybı durumu */}
      {webglLost && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#0E2148]/90 p-6 text-center"
        >
          <div className="max-w-sm rounded-2xl border border-white/15 bg-[#132a4f] p-5 text-sm text-slate-100 shadow-xl">
            <p className="font-semibold text-[#ffcf5c]">3B Harita Bağlamı Yenileniyor</p>
            <p className="mt-1.5 text-slate-300">
              Tarayıcı grafik bağlamı geçici olarak kesildi. Sayfayı yenileyerek haritayı tekrar yükleyebilirsiniz.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
