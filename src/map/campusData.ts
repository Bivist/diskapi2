import type { LngLat } from '../routing/dijkstra';

export type BuildingCategory = 'Tümü' | 'Akademik' | 'Amfi' | 'İdari' | 'Sosyal' | 'Laboratuvar';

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
}

export interface BuildingsDataset {
  kampus: string;
  guncelleme: string;
  binalar: CampusBuilding[];
}

/**
 * meteo tarafı.kml dosyasından aktarılan Ankara Üniversitesi
 * Ziraat Fakültesi Dışkapı Kampüsü dış sınır koordinatları.
 */
export const CAMPUS: LngLat[] = [
  [32.86732833839652, 39.96478678878996],
  [32.86691995292726, 39.9647803288733],
  [32.8670623126162, 39.96394824994038],
  [32.86635061499067, 39.96383356333156],
  [32.86627374725333, 39.96405405646658],
  [32.86587068920988, 39.96397582944994],
  [32.86538927265685, 39.96567589469775],
  [32.86522563103789, 39.96566591991395],
  [32.86467017711573, 39.96532176861221],
  [32.86432576835936, 39.96512618144475],
  [32.86352318754849, 39.96494288226143],
  [32.86313230777046, 39.9647117314674],
  [32.86292521039957, 39.96416383925293],
  [32.86257483416161, 39.96338497386301],
  [32.86209140674028, 39.96224027976255],
  [32.86188045561481, 39.96167613595551],
  [32.86159800412261, 39.9606960179923],
  [32.86143608585302, 39.9599673737784],
  [32.8615609309224, 39.95972359067057],
  [32.86229868849544, 39.95949147996778],
  [32.86297344806789, 39.95950612512033],
  [32.86442492486559, 39.95948453665758],
  [32.86502083398376, 39.9594555179652],
  [32.8654772851451, 39.95956762884313],
  [32.86612640672215, 39.96025343008127],
  [32.86682153001098, 39.96098843763902],
  [32.86690664497506, 39.96106305583957],
  [32.86869162257763, 39.96268540896547],
  [32.86802043212351, 39.96319379717751],
  [32.86932454343969, 39.9649003599289],
  [32.86930491527181, 39.96497499907809],
  [32.86774346655076, 39.96548032493963],
  [32.86732833839652, 39.96478678878996],
];

export const CAMPUS_LOOK_AT = {
  center: [32.8651, 39.9623] as LngLat,
  zoom: 16.2,
  pitch: 52,
  bearing: 21.24,
};

export const CAMPUS_MAX_BOUNDS: [LngLat, LngLat] = [
  [32.848, 39.948],
  [32.882, 39.976],
];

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

export function campusBoundaryGeoJSON(): PolygonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'dışkapı-meteo tarafı' },
        geometry: {
          type: 'Polygon',
          coordinates: [CAMPUS],
        },
      },
    ],
  };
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
