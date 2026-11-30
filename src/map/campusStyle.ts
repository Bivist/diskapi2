import type { StyleSpecification } from 'maplibre-gl';
import { campusBoundaryGeoJSON } from './campusData';

export type TileProvider = 'maptiler' | 'openfreemap';

/**
 * MapLibre stil doğrulayıcısı ile uyumlu stil üretici.
 * Görsel kimlik: yeşil zemin üstünde krem 3B binalar, lacivert etiketler, sarı kampüs vurgusu.
 * MapTiler anahtarı varsa birincil kaynak olarak MapTiler; yoksa veya hata olursa
 * anahtar gerektirmeyen OpenFreeMap OpenMapTiles vektör karoları kullanılır.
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

  const textFont = useMapTiler ? ['Noto Sans Regular'] : ['Noto Sans Regular'];

  return {
    version: 8,
    name: 'Diskapi Kampus 3D',
    glyphs: glyphsUrl,
    sources: {
      basemap: vectorSource,
      'campus-boundary': {
        type: 'geojson',
        data: campusBoundaryGeoJSON(),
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
        filter: ['in', ['get', 'class'], ['literal', ['park', 'grass', 'cemetery', 'recreation_ground', 'wood']]],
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
        source: 'campus-boundary',
        paint: {
          'fill-color': '#bdd8a7',
          'fill-opacity': 0.65,
        },
      },
      {
        id: 'roads-minor',
        type: 'line',
        source: 'basemap',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'path', 'track', 'pedestrian']]],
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
        id: 'roads-major',
        type: 'line',
        source: 'basemap',
        'source-layer': 'transportation',
        filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary', 'tertiary', 'trunk', 'motorway']]],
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
        id: 'campus-boundary-line',
        type: 'line',
        source: 'campus-boundary',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#0c1e3a',
          'line-width': 3,
          'line-dasharray': [2, 1.5],
          'line-opacity': 0.85,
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
          'fill-extrusion-opacity': 0.78,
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
    ],
  };
}
