import type { GeoJSONSourceSpecification, StyleSpecification } from 'maplibre-gl';
import {
  campusKoprualtiGeoJSON,
  campusMaskGeoJSON,
  campusSinirGeoJSON,
  campusZoneLabelsGeoJSON,
} from './campusData';

export type TileProvider = 'maptiler' | 'openfreemap';

/**
 * MapLibre stil doğrulayıcısı ile uyumlu stil üretici.
 * Görsel kimlik:
 * - Yeşil kampüs zemini (#bdd8a7 / #d7e6c9)
 * - Köprüaltı geçiş bölgesi (hafif saydam siyahımsı dolgu)
 * - Krem 3B binalar (#efe7d6 / #faf4e6)
 * - 5 yerleşke bölgesinin dışını kapatan #0E2148 lacivert maske (`maske`)
 * - Bölgeleri çevreleyen #ffcf5c sarı sınır çizgisi (`sinir` ve `koprualti`)
 */
export function buildCampusMapStyle(
  provider: TileProvider,
  mapTilerKey?: string
): StyleSpecification {
  const useMapTiler = provider === 'maptiler' && Boolean(mapTilerKey && mapTilerKey.trim());

  const vectorSource = useMapTiler
    ? {
        type: 'vector' as const,
        url: `https://api.maptiler.com/tiles/v3/tiles.json?key=${encodeURIComponent(mapTilerKey!.trim())}`,
        attribution: '© MapTiler © OpenStreetMap contributors',
      }
    : {
        type: 'vector' as const,
        url: 'https://tiles.openfreemap.org/planet',
        attribution: 'OpenFreeMap © OpenMapTiles · © OpenStreetMap contributors',
      };

  const glyphsUrl = useMapTiler
    ? `https://api.maptiler.com/fonts/{fontstack}/{range}.pbf?key=${encodeURIComponent(mapTilerKey!.trim())}`
    : 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

  const textFont = ['Noto Sans Regular'];

  return {
    version: 8,
    name: 'Diskapi Kampus 3D',
    glyphs: glyphsUrl,
    sources: {
      basemap: vectorSource,
      maske: {
        type: 'geojson',
        data: campusMaskGeoJSON() as unknown as GeoJSONSourceSpecification['data'],
        tolerance: 0,
        buffer: 128,
        maxzoom: 18,
      },
      sinir: {
        type: 'geojson',
        data: campusSinirGeoJSON() as unknown as GeoJSONSourceSpecification['data'],
        tolerance: 0,
        buffer: 128,
        maxzoom: 18,
      },
      koprualti: {
        type: 'geojson',
        data: campusKoprualtiGeoJSON() as unknown as GeoJSONSourceSpecification['data'],
        tolerance: 0,
        buffer: 128,
        maxzoom: 18,
      },
      'zone-labels': {
        type: 'geojson',
        data: campusZoneLabelsGeoJSON() as unknown as GeoJSONSourceSpecification['data'],
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': '#d7e6c9',
        },
      },
      {
        id: 'landuse-park',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'landuse',
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['park', 'grass', 'cemetery', 'recreation_ground', 'wood']],
        ],
        paint: {
          'fill-color': '#c7ddb5',
          'fill-opacity': 0.85,
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'landcover',
        filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood', 'farmland']]],
        paint: {
          'fill-color': '#cfe3be',
          'fill-opacity': 0.75,
        },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'water',
        paint: {
          'fill-color': '#8bb8d6',
        },
      },
      {
        id: 'campus-ground-fill',
        type: 'fill',
        source: 'sinir',
        paint: {
          'fill-color': '#bdd8a7',
          'fill-opacity': 0.6,
        },
      },
      {
        id: 'koprualti-fill',
        type: 'fill',
        source: 'koprualti',
        paint: {
          'fill-color': '#081022',
          'fill-opacity': 0.5,
          'fill-opacity-transition': { duration: 400 },
        },
      },
      {
        id: 'roads-minor',
        type: 'line',
        source: 'basemap',
        'source-layer': 'transportation',
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['minor', 'service', 'path', 'track', 'pedestrian']],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#eef2e6',
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.2, 16, 4, 18, 8],
        },
      },
      {
        id: 'roads-major-casing',
        type: 'line',
        source: 'basemap',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary', 'tertiary', 'trunk']]],
        paint: {
          'line-color': '#9eb398',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3, 16, 9, 18, 16],
          'line-opacity': 0.35,
        },
      },
      {
        id: 'roads-major',
        type: 'line',
        source: 'basemap',
        'source-layer': 'transportation',
        filter: [
          'in',
          ['get', 'class'],
          ['literal', ['primary', 'secondary', 'tertiary', 'trunk', 'motorway']],
        ],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 2, 16, 7, 18, 13],
        },
      },
      {
        id: 'osm-buildings-3d',
        type: 'fill-extrusion',
        source: 'basemap',
        'source-layer': 'building',
        minzoom: 13.5,
        paint: {
          'fill-extrusion-color': '#efe7d6',
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 10],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.88,
        },
      },
      {
        id: 'road-labels',
        type: 'symbol',
        source: 'basemap',
        'source-layer': 'transportation_name',
        minzoom: 14.5,
        layout: {
          'text-field': ['coalesce', ['get', 'name:tr'], ['get', 'name']],
          'text-font': textFont,
          'text-size': 11,
          'symbol-placement': 'line',
        },
        paint: {
          'text-color': '#132a4f',
          'text-halo-color': '#faf6ec',
          'text-halo-width': 1.5,
        },
      },
      // Kampüs dışını (ve seçili olmayan bölgeleri) kapatan #0E2148 lacivert maske
      {
        id: 'maske-layer',
        type: 'fill',
        source: 'maske',
        paint: {
          'fill-color': '#0E2148',
          'fill-opacity': 0.92,
          'fill-opacity-transition': { duration: 450 },
        },
      },
      // 4 ana yerleşke bölgesinin sarı (#ffcf5c) dış sınır çizgisi
      {
        id: 'sinir-line',
        type: 'line',
        source: 'sinir',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#ffcf5c',
          'line-width': 3,
          'line-opacity': 0.95,
        },
      },
      // Köprüaltı ayrı katmanının lacivert/siyah uyumlu kesikli sınır çizgisi
      {
        id: 'koprualti-line',
        type: 'line',
        source: 'koprualti',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#93b4e8',
          'line-width': 2.2,
          'line-dasharray': [3, 2],
          'line-opacity': 0.85,
        },
      },
      // Yerleşke bölge isim etiketleri
      {
        id: 'zone-labels-layer',
        type: 'symbol',
        source: 'zone-labels',
        maxzoom: 16.5,
        layout: {
          'text-field': ['get', 'name'],
          'text-font': textFont,
          'text-size': 13,
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#0E2148',
          'text-halo-color': '#ffcf5c',
          'text-halo-width': 2,
        },
      },
    ],
  };
}
