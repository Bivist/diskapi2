import polygonClipping from 'polygon-clipping';
import type { LngLat } from '../routing/dijkstra';

export type BuildingCategory = 'Tümü' | 'Akademik' | 'Amfi' | 'İdari' | 'Sosyal' | 'Laboratuvar';

export interface BuildingPhoto {
  url: string;
  baslik: string;
}

export type FloorRoomKind =
  | 'amfi'
  | 'laboratuvar'
  | 'ofis'
  | 'sosyal'
  | 'ortak'
  | 'giris';

export interface FloorPlanRoom {
  id: string;
  kod: string;
  ad: string;
  tur: FloorRoomKind;
  x: number;
  y: number;
  w: number;
  h: number;
  aciklama?: string;
}

export interface BuildingFloorPlan {
  katNo: number;
  katAdi: string;
  odalar: FloorPlanRoom[];
  merdiven?: Array<{ x: number; y: number; etiket?: string }>;
  giris?: { x: number; y: number; etiket?: string };
}

export interface CampusBuilding {
  id: string;
  ad: string;
  tur: Exclude<BuildingCategory, 'Tümü'>;
  bolumler: string[];
  koordinat: LngLat;
  girisKoordinat: LngLat;
  yukseklik: number;
  katSayisi: number;
  aciklama: string;
  footprint: LngLat[];
  fotograflar?: BuildingPhoto[];
  katPlanlari?: BuildingFloorPlan[];
}

export interface BuildingsDataset {
  kampus: string;
  guncelleme: string;
  binalar: CampusBuilding[];
}

export interface CampusZone {
  id: string;
  name: string;
  shortName: string;
  coordinates: LngLat[];
}

/**
 * 5 yerleşke bölgesi [boylam, enlem] koordinatları:
 * Dışkapı / Meteo Tarafı, TYS Tarafı, GSF, Veteriner Tarafı ve Köprüaltı.
 */
export const CAMPUS_ZONES: CampusZone[] = [
  {
    id: 'diskapi-meteo',
    name: 'Dışkapı / Meteo Tarafı',
    shortName: 'Dışkapı / Meteo',
    coordinates: [
      [32.867328, 39.964787], [32.866920, 39.964780], [32.867062, 39.963948],
      [32.866351, 39.963834], [32.866274, 39.964054], [32.865871, 39.963976],
      [32.865389, 39.965676], [32.865226, 39.965666], [32.864670, 39.965322],
      [32.864326, 39.965126], [32.863523, 39.964943], [32.863132, 39.964712],
      [32.862925, 39.964164], [32.862575, 39.963385], [32.862091, 39.962240],
      [32.861880, 39.961676], [32.861598, 39.960696], [32.861436, 39.959967],
      [32.861561, 39.959724], [32.862299, 39.959491], [32.862973, 39.959506],
      [32.864425, 39.959485], [32.865021, 39.959456], [32.865477, 39.959568],
      [32.866126, 39.960253], [32.866822, 39.960988], [32.866907, 39.961063],
      [32.868692, 39.962685], [32.868020, 39.963194], [32.869325, 39.964900],
      [32.869305, 39.964975], [32.867743, 39.965480],
    ],
  },
  {
    id: 'tys',
    name: 'TYS Tarafı',
    shortName: 'TYS Tarafı',
    coordinates: [
      [32.862185, 39.963395], [32.862391, 39.963923], [32.862538, 39.964358],
      [32.862635, 39.964675], [32.862612, 39.964964], [32.862171, 39.965342],
      [32.861304, 39.965750], [32.860339, 39.966049], [32.859660, 39.966121],
      [32.859074, 39.966087], [32.858641, 39.966008], [32.858463, 39.965792],
      [32.858393, 39.965569], [32.858456, 39.965352], [32.858675, 39.964903],
      [32.859015, 39.964073], [32.859167, 39.963195], [32.859085, 39.962177],
      [32.858965, 39.961887], [32.859072, 39.961830], [32.859295, 39.961705],
      [32.859461, 39.961548], [32.859751, 39.961249], [32.860140, 39.960884],
      [32.860601, 39.960478], [32.860925, 39.960536], [32.861063, 39.960771],
      [32.861403, 39.961415], [32.861666, 39.961999], [32.861948, 39.962776],
    ],
  },
  {
    id: 'gsf',
    name: 'GSF',
    shortName: 'GSF',
    coordinates: [
      [32.858718, 39.961240], [32.858537, 39.960973], [32.858467, 39.960679],
      [32.858552, 39.960524], [32.859153, 39.960110], [32.859761, 39.959771],
      [32.860128, 39.959974], [32.860640, 39.960208], [32.860404, 39.960384],
      [32.859545, 39.961307], [32.859322, 39.961536], [32.859133, 39.961657],
      [32.858959, 39.961668],
    ],
  },
  {
    id: 'vet',
    name: 'Veteriner Tarafı',
    shortName: 'Veteriner Tarafı',
    coordinates: [
      [32.863885, 39.959517], [32.863871, 39.959466], [32.863659, 39.959144],
      [32.863252, 39.959157], [32.862686, 39.959098], [32.862291, 39.959069],
      [32.862079, 39.958944], [32.861905, 39.958623], [32.861679, 39.958350],
      [32.861292, 39.958246], [32.860971, 39.958096], [32.860851, 39.957734],
      [32.860588, 39.957097], [32.860130, 39.956400], [32.859755, 39.955950],
      [32.859240, 39.955526], [32.859133, 39.955412], [32.859164, 39.955336],
      [32.859979, 39.954853], [32.860445, 39.954544], [32.860754, 39.954822],
      [32.861716, 39.955727], [32.862938, 39.956844], [32.863199, 39.957088],
      [32.863458, 39.957299], [32.863762, 39.957645], [32.864530, 39.958539],
      [32.864975, 39.958971], [32.864820, 39.959161], [32.864278, 39.959197],
      [32.863747, 39.959140], [32.863979, 39.959524],
    ],
  },
  {
    id: 'koprualti',
    name: 'Köprüaltı',
    shortName: 'Köprüaltı',
    coordinates: [
      [32.862851, 39.964845], [32.862009, 39.962799], [32.861401, 39.961265],
      [32.860897, 39.960286], [32.861478, 39.960201], [32.861677, 39.961001],
      [32.861926, 39.961791], [32.862423, 39.962996], [32.863134, 39.964695],
    ],
  },
];

function closeRing(coords: LngLat[]): LngLat[] {
  if (coords.length === 0) return coords;
  const first = coords[0];
  const last = coords[coords.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) return [...coords];
  return [...coords, first];
}

function signedArea(ring: LngLat[]): number {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return area / 2;
}

/**
 * RFC 7946 GeoJSON sarım yönü düzenleyici:
 * Dış halka saat yönünün tersine (CCW, pozitif alan),
 * iç delikler (holes) saat yönünde (CW, negatif alan) olmalıdır.
 */
function ensureWinding(coords: LngLat[], clockwise: boolean): LngLat[] {
  const closed = closeRing(coords);
  const area = signedArea(closed);
  const isClockwise = area < 0;
  return isClockwise === clockwise ? closed : [...closed].reverse();
}

export function computeRingBounds(rings: LngLat[][]): [LngLat, LngLat] {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  for (const ring of rings) {
    for (const [lng, lat] of ring) {
      if (lng < minLng) minLng = lng;
      if (lat < minLat) minLat = lat;
      if (lng > maxLng) maxLng = lng;
      if (lat > maxLat) maxLat = lat;
    }
  }
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}

export const CAMPUS_BOUNDS: [LngLat, LngLat] = computeRingBounds(
  CAMPUS_ZONES.map((z) => z.coordinates)
);

const PAN_PAD_LNG = 0.012;
const PAN_PAD_LAT = 0.009;

export const MAX_PAN_BOUNDS: [LngLat, LngLat] = [
  [CAMPUS_BOUNDS[0][0] - PAN_PAD_LNG, CAMPUS_BOUNDS[0][1] - PAN_PAD_LAT],
  [CAMPUS_BOUNDS[1][0] + PAN_PAD_LNG, CAMPUS_BOUNDS[1][1] + PAN_PAD_LAT],
];

export const CAMPUS_LOOK_AT = {
  center: [
    (CAMPUS_BOUNDS[0][0] + CAMPUS_BOUNDS[1][0]) / 2,
    (CAMPUS_BOUNDS[0][1] + CAMPUS_BOUNDS[1][1]) / 2,
  ] as LngLat,
  zoom: 15.2,
  pitch: 46,
  bearing: 16,
};

export interface PolygonFeature {
  type: 'Feature';
  id?: string;
  properties: Record<string, string | number | boolean>;
  geometry: {
    type: 'Polygon';
    coordinates: LngLat[][];
  };
}

export interface PolygonFeatureCollection {
  type: 'FeatureCollection';
  features: PolygonFeature[];
}

export interface MultiPolygonFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: Record<string, string>;
    geometry: {
      type: 'MultiPolygon';
      coordinates: LngLat[][][];
    };
  }>;
}

export interface PointFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: { id: string; name: string };
    geometry: {
      type: 'Point';
      coordinates: LngLat;
    };
  }>;
}

/**
 * Seçili yerleşke bölgelerini (boşsa tüm 5 bölgeyi) dışarıda bırakan
 * çakışmasız MultiPolygon lacivert maske üretir.
 * Bitişik bölgeler birleştirilip dış çerçeveden çıkarıldığı için yakınlaştırmada
 * delik ters dönmesi (earcut/tesselation bozulması) yaşanmaz ve seçilmeyen
 * bölgeler tamamen karanlık maske altında kalır.
 */
export function campusMaskGeoJSON(activeZoneIds?: string[]): MultiPolygonFeatureCollection {
  const outerWorldRing = ensureWinding(
    [
      [32.72, 39.88],
      [33.00, 39.88],
      [33.00, 40.06],
      [32.72, 40.06],
    ],
    false
  );

  const activeZones =
    activeZoneIds && activeZoneIds.length > 0
      ? CAMPUS_ZONES.filter((zone) => activeZoneIds.includes(zone.id))
      : CAMPUS_ZONES;

  const outerPoly: polygonClipping.Polygon = [outerWorldRing.map(([x, y]) => [x, y])];
  const zonePolys: polygonClipping.Polygon[] = activeZones.map((zone) => [
    ensureWinding(zone.coordinates, false).map(([x, y]) => [x, y]),
  ]);

  const diffResult =
    zonePolys.length > 0
      ? polygonClipping.difference(outerPoly, ...zonePolys)
      : [outerPoly];

  const normalizedMultiPolygon: LngLat[][][] = diffResult
    .map((poly) =>
      poly
        .map((ring, idx) => ensureWinding(ring as LngLat[], idx > 0))
        .filter((ring) => ring.length >= 4)
    )
    .filter((poly) => poly.length > 0);

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'kampus-disi-maske' },
        geometry: {
          type: 'MultiPolygon',
          coordinates: normalizedMultiPolygon,
        },
      },
    ],
  };
}

/**
 * Yeşil kampüs zeminli 4 ana yerleşke bölgesinin sınırlarını sarı (#ffcf5c)
 * çizgi ve yeşil zemin dolgusu için ayrı Polygon özellikleri olarak döndürür.
 * Köprüaltı ayrı bir lacivert/siyah geçiş bölgesi olarak `campusKoprualtiGeoJSON` ile çizilir.
 */
export function campusSinirGeoJSON(activeZoneIds?: string[]): PolygonFeatureCollection {
  const hasFilter = Boolean(activeZoneIds && activeZoneIds.length > 0);
  return {
    type: 'FeatureCollection',
    features: CAMPUS_ZONES.filter(
      (zone) => zone.id !== 'koprualti' && (!hasFilter || activeZoneIds!.includes(zone.id))
    ).map((zone) => ({
      type: 'Feature',
      properties: {
        id: zone.id,
        name: zone.name,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [ensureWinding(zone.coordinates, false)],
      },
    })),
  };
}

/**
 * Yerleşkeler arası geçiş olan Köprüaltı bölgesini yeşil zeminlerle çakışmayacak
 * şekilde kırparak ayrı bir katman verisi (GeoJSON) olarak döndürür.
 */
export function campusKoprualtiGeoJSON(activeZoneIds?: string[]): PolygonFeatureCollection {
  const hasFilter = Boolean(activeZoneIds && activeZoneIds.length > 0);
  if (hasFilter && !activeZoneIds!.includes('koprualti')) {
    return {
      type: 'FeatureCollection',
      features: [],
    };
  }

  const koprualti = CAMPUS_ZONES.find((zone) => zone.id === 'koprualti');
  if (!koprualti) {
    return {
      type: 'FeatureCollection',
      features: [],
    };
  }

  const kopruPoly: polygonClipping.Polygon = [
    ensureWinding(koprualti.coordinates, false).map(([x, y]) => [x, y]),
  ];
  const greenPolys: polygonClipping.Polygon[] = CAMPUS_ZONES.filter(
    (zone) => zone.id !== 'koprualti'
  ).map((zone) => [ensureWinding(zone.coordinates, false).map(([x, y]) => [x, y])]);

  const nonOverlapping = polygonClipping.difference(kopruPoly, ...greenPolys);

  return {
    type: 'FeatureCollection',
    features: nonOverlapping
      .map((poly, idx) => ({
        type: 'Feature' as const,
        properties: {
          id: koprualti.id,
          name: koprualti.name,
          part: idx,
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: poly
            .map((ring, ringIdx) => ensureWinding(ring as LngLat[], ringIdx > 0))
            .filter((ring) => ring.length >= 4),
        },
      }))
      .filter((feature) => feature.geometry.coordinates.length > 0),
  };
}

/**
 * Aktif yerleşke bölgelerinin merkez etiket noktaları.
 */
export function campusZoneLabelsGeoJSON(activeZoneIds?: string[]): PointFeatureCollection {
  const hasFilter = Boolean(activeZoneIds && activeZoneIds.length > 0);
  return {
    type: 'FeatureCollection',
    features: CAMPUS_ZONES.filter(
      (zone) => !hasFilter || activeZoneIds!.includes(zone.id)
    ).map((zone) => {
      let sumLng = 0;
      let sumLat = 0;
      for (const [lng, lat] of zone.coordinates) {
        sumLng += lng;
        sumLat += lat;
      }
      const len = zone.coordinates.length || 1;
      return {
        type: 'Feature',
        properties: {
          id: zone.id,
          name: zone.name,
        },
        geometry: {
          type: 'Point',
          coordinates: [sumLng / len, sumLat / len],
        },
      };
    }),
  };
}

export function getZoneBounds(zoneId: string): [LngLat, LngLat] | null {
  const zone = CAMPUS_ZONES.find((z) => z.id === zoneId);
  if (!zone) return null;
  return computeRingBounds([zone.coordinates]);
}

export function getMultiZoneBounds(zoneIds: string[]): [LngLat, LngLat] {
  if (!zoneIds || zoneIds.length === 0) return CAMPUS_BOUNDS;
  const selectedZones = CAMPUS_ZONES.filter((z) => zoneIds.includes(z.id));
  if (selectedZones.length === 0) return CAMPUS_BOUNDS;
  return computeRingBounds(selectedZones.map((z) => z.coordinates));
}

function pointInRing(pt: LngLat, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > pt[1] !== yj > pt[1] &&
      pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointInActiveZones(pt: LngLat, activeZoneIds: string[]): boolean {
  if (!activeZoneIds || activeZoneIds.length === 0) return true;
  return CAMPUS_ZONES.some(
    (zone) => activeZoneIds.includes(zone.id) && pointInRing(pt, zone.coordinates)
  );
}

export function campusBuildingsGeoJSON(
  buildings: CampusBuilding[],
  selectedId: string | null
): PolygonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: buildings.map((b) => ({
      type: 'Feature',
      id: b.id,
      properties: {
        id: b.id,
        ad: b.ad,
        tur: b.tur,
        yukseklik: b.yukseklik,
        selected: b.id === selectedId,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [b.footprint],
      },
    })),
  };
}
