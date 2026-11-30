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

import { Compass, Layers, AlertTriangle, RotateCcw } from 'lucide-react';
import {
  CAMPUS_LOOK_AT,
  CAMPUS_MAX_BOUNDS,
  campusBuildingsGeoJSON,
  type CampusBuilding,
} from '../map/campusData';
import { buildCampusMapStyle, type TileProvider } from '../map/campusStyle';
import type { LngLat, RouteResult, WalkwayFeatureCollection } from '../routing/dijkstra';

interface CampusMapProps {
  buildings: CampusBuilding[];
  selectedBuildingId: string | null;
  onSelectBuilding: (building: CampusBuilding) => void;
  walkways: WalkwayFeatureCollection | null;
  activeRoute: RouteResult | null;
  userOriginCoord?: LngLat | null;
  mapTilerKey?: string;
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
}: CampusMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const routeMarkersRef = useRef<Marker[]>([]);

  const buildingsRef = useRef<CampusBuilding[]>(buildings);
  const walkwaysRef = useRef<WalkwayFeatureCollection | null>(walkways);
  const activeRouteRef = useRef<RouteResult | null>(activeRoute);
  const userOriginRef = useRef<LngLat | null | undefined>(userOriginCoord);
  const onSelectRef = useRef(onSelectBuilding);

  const [is3D, setIs3D] = useState(true);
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
          'line-color': '#0c1e3a',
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
          'line-color': '#f5c518',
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
      center: CAMPUS_LOOK_AT.center,
      zoom: CAMPUS_LOOK_AT.zoom,
      pitch: CAMPUS_LOOK_AT.pitch,
      bearing: CAMPUS_LOOK_AT.bearing,
      maxBounds: CAMPUS_MAX_BOUNDS,
      minZoom: 14,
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
        map.addLayer({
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
        });
      }

      ensureRouteSourceAndLayers(map);

      if (!map.getSource('campus-buildings')) {
        map.addSource('campus-buildings', {
          type: 'geojson',
          data: campusBuildingsGeoJSON(buildingsRef.current, null) as unknown as Parameters<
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
              '#f5c518',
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
              '#0c1e3a',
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

    if (prefersReducedMotion) {
      map.setPitch(0);
      setIs3D(false);
    }

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      routeMarkersRef.current.forEach((m) => m.remove());
      routeMarkersRef.current = [];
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
          'flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0c1e3a] text-xs font-extrabold shadow-lg';
        el.style.backgroundColor = bg;
        el.style.color = fg;
        el.textContent = label;
        return el;
      };

      const startMarker = new Marker({ element: makePin('A', '#16a34a', '#ffffff') })
        .setLngLat(fullCoords[0])
        .addTo(map);
      const endMarker = new Marker({ element: makePin('B', '#f5c518', '#0c1e3a') })
        .setLngLat(fullCoords[fullCoords.length - 1])
        .addTo(map);
      routeMarkersRef.current = [startMarker, endMarker];

      const bounds = new LngLatBounds(fullCoords[0], fullCoords[0]);
      for (const pt of fullCoords) bounds.extend(pt);

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.fitBounds(bounds, {
        padding: { top: 80, bottom: 140, left: 60, right: 60 },
        maxZoom: 17.6,
        duration: prefersReducedMotion ? 0 : 750,
      });
    }
  }, [activeRoute, userOriginCoord]);

  // Bina verisi ve seçili bina vurgusunu güncelle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const source = map.getSource('campus-buildings') as GeoJSONSource | undefined;
    if (source) {
      source.setData(
        campusBuildingsGeoJSON(buildings, selectedBuildingId) as unknown as Parameters<
          GeoJSONSource['setData']
        >[0]
      );
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = buildings.map((building) => {
      const isSelected = building.id === selectedBuildingId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${building.ad} (${building.tur}) detaylarını aç`);
      btn.className = [
        'group flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold shadow-md transition-transform focus-visible:outline-2 focus-visible:outline-[#f5c518]',
        isSelected
          ? 'bg-[#f5c518] text-[#0c1e3a] ring-2 ring-[#0c1e3a] scale-105 z-20'
          : 'bg-[#0c1e3a]/90 text-[#faf6ec] border border-white/20 hover:bg-[#132a4f] hover:scale-105',
      ].join(' ');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'max-w-[130px] truncate';
      labelSpan.textContent = building.ad.split('(')[0].trim();
      btn.appendChild(labelSpan);

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectRef.current(building);
      });

      return new Marker({ element: btn, anchor: 'bottom' })
        .setLngLat(building.koordinat)
        .addTo(map);
    });
  }, [buildings, selectedBuildingId]);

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
      pitch: is3D ? 55 : 0,
      duration: prefersReducedMotion ? 0 : 750,
    });
  }, [selectedBuildingId, buildings, is3D]);

  const handleToggle3D = () => {
    const map = mapRef.current;
    if (!map) return;
    const next = !is3D;
    setIs3D(next);
    map.easeTo({ pitch: next ? 52 : 0, duration: 350 });
  };

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: CAMPUS_LOOK_AT.center,
      zoom: CAMPUS_LOOK_AT.zoom,
      pitch: is3D ? CAMPUS_LOOK_AT.pitch : 0,
      bearing: CAMPUS_LOOK_AT.bearing,
      duration: 600,
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#d7e6c9]">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="region"
        aria-label="Ankara Üniversitesi Ziraat Fakültesi Dışkapı Kampüsü 3 boyutlu haritası"
      />

      {/* Harita görünüm araçları (mobilde aktif rota kartıyla çakışmaz) */}
      <div
        className={`pointer-events-auto absolute right-3 z-10 flex flex-col gap-2 lg:bottom-10 ${
          activeRoute ? 'bottom-22' : 'bottom-4'
        }`}
      >
        <button
          type="button"
          onClick={handleToggle3D}
          aria-pressed={is3D}
          aria-label={is3D ? '2 boyutlu görünüme geç' : '3 boyutlu görünüme geç'}
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#0c1e3a]/95 px-3.5 py-2 text-xs font-semibold text-[#faf6ec] shadow-lg transition-colors hover:bg-[#132a4f]"
        >
          <Layers className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
          <span>{is3D ? '3B Görünüm' : '2B Görünüm'}</span>
        </button>

        <button
          type="button"
          onClick={handleResetView}
          aria-label="Kampüs genel görünümüne dön"
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#0c1e3a]/95 px-3.5 py-2 text-xs font-semibold text-[#faf6ec] shadow-lg transition-colors hover:bg-[#132a4f]"
        >
          <RotateCcw className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
          <span>Kampüse Odaklan</span>
        </button>
      </div>

      {/* Aktif harita katmanı göstergesi */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden items-center gap-2 rounded-lg bg-[#0c1e3a]/85 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur-sm lg:flex">
        <Compass className="h-3.5 w-3.5 text-[#f5c518]" aria-hidden="true" />
        <span>
          Katman: {provider === 'maptiler' ? 'MapTiler Vektör' : 'OpenFreeMap (Açık Kaynak)'}
        </span>
      </div>

      {/* Kota veya fallback bildirimi */}
      {mapNotice && (
        <div
          role="status"
          className="absolute left-3 right-16 top-3 z-20 flex items-start gap-2 rounded-xl border border-[#f5c518]/40 bg-[#0c1e3a]/95 px-3.5 py-2.5 text-xs text-slate-100 shadow-lg md:left-auto md:right-16 md:max-w-md"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f5c518]" aria-hidden="true" />
          <p>{mapNotice}</p>
        </div>
      )}

      {/* WebGL bağlamı kaybı durumu */}
      {webglLost && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#0c1e3a]/90 p-6 text-center"
        >
          <div className="max-w-sm rounded-2xl border border-white/15 bg-[#132a4f] p-5 text-sm text-slate-100 shadow-xl">
            <p className="font-semibold text-[#f5c518]">3B Harita Bağlamı Yenileniyor</p>
            <p className="mt-1.5 text-slate-300">
              Tarayıcı grafik bağlamı geçici olarak kesildi. Sayfayı yenileyerek haritayı tekrar yükleyebilirsiniz.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
