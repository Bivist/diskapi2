/**
 * Kampüs içi Dijkstra en kısa yürüyüş yolu motoru.
 * Harici yönlendirme servisi kullanmadan, yerel GeoJSON yürüyüş ağı üzerinde çalışır.
 */

export type LngLat = [number, number];

export interface WalkwayFeature {
  type: 'Feature';
  properties?: {
    id?: string;
    name?: string;
    accessible?: boolean;
  };
  geometry: {
    type: 'LineString';
    coordinates: LngLat[];
  };
}

export interface WalkwayFeatureCollection {
  type: 'FeatureCollection';
  features: WalkwayFeature[];
}

export interface RouteStep {
  pathName: string;
  distanceMeters: number;
}

export interface RouteResult {
  coordinates: LngLat[];
  distanceMeters: number;
  estimatedWalkMinutes: number;
  steps: RouteStep[];
  nearestStartDistanceMeters: number;
}

interface GraphEdge {
  to: string;
  weight: number;
  name: string;
}

const EARTH_RADIUS_M = 6371000;

export function haversineDistanceMeters(a: LngLat, b: LngLat): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

function nodeKey(coord: LngLat): string {
  return `${coord[0].toFixed(6)},${coord[1].toFixed(6)}`;
}

export class CampusWalkwayGraph {
  private nodes = new Map<string, LngLat>();
  private adjacency = new Map<string, GraphEdge[]>();

  static fromGeoJSON(collection: WalkwayFeatureCollection): CampusWalkwayGraph {
    const graph = new CampusWalkwayGraph();
    for (const feature of collection.features) {
      if (feature.geometry?.type !== 'LineString') continue;
      const coords = feature.geometry.coordinates;
      const pathName = feature.properties?.name || 'Kampüs Yürüyüş Yolu';
      for (let i = 0; i < coords.length - 1; i++) {
        graph.addUndirectedEdge(coords[i], coords[i + 1], pathName);
      }
    }
    return graph;
  }

  addUndirectedEdge(a: LngLat, b: LngLat, name = 'Kampüs Yürüyüş Yolu'): void {
    const keyA = nodeKey(a);
    const keyB = nodeKey(b);
    if (!this.nodes.has(keyA)) this.nodes.set(keyA, a);
    if (!this.nodes.has(keyB)) this.nodes.set(keyB, b);

    const dist = haversineDistanceMeters(a, b);
    const listA = this.adjacency.get(keyA) ?? [];
    listA.push({ to: keyB, weight: dist, name });
    this.adjacency.set(keyA, listA);

    const listB = this.adjacency.get(keyB) ?? [];
    listB.push({ to: keyA, weight: dist, name });
    this.adjacency.set(keyB, listB);
  }

  findNearestNode(target: LngLat): { key: string; distanceMeters: number } | null {
    let bestKey: string | null = null;
    let bestDist = Infinity;
    for (const [key, coord] of this.nodes.entries()) {
      const dist = haversineDistanceMeters(coord, target);
      if (dist < bestDist) {
        bestDist = dist;
        bestKey = key;
      }
    }
    return bestKey ? { key: bestKey, distanceMeters: bestDist } : null;
  }

  shortestPath(from: LngLat, to: LngLat): RouteResult | null {
    const startMatch = this.findNearestNode(from);
    const endMatch = this.findNearestNode(to);
    if (!startMatch || !endMatch) return null;

    const startKey = startMatch.key;
    const endKey = endMatch.key;

    const dist = new Map<string, number>();
    const prev = new Map<string, { node: string; edgeName: string; edgeDist: number }>();
    const unvisited = new Set<string>();

    for (const key of this.nodes.keys()) {
      dist.set(key, Infinity);
      unvisited.add(key);
    }
    dist.set(startKey, 0);

    while (unvisited.size > 0) {
      let current: string | null = null;
      let smallest = Infinity;
      for (const candidate of unvisited) {
        const d = dist.get(candidate) ?? Infinity;
        if (d < smallest) {
          smallest = d;
          current = candidate;
        }
      }

      if (current === null || smallest === Infinity) break;
      if (current === endKey) break;

      unvisited.delete(current);

      for (const edge of this.adjacency.get(current) ?? []) {
        if (!unvisited.has(edge.to)) continue;
        const alt = smallest + edge.weight;
        if (alt < (dist.get(edge.to) ?? Infinity)) {
          dist.set(edge.to, alt);
          prev.set(edge.to, { node: current, edgeName: edge.name, edgeDist: edge.weight });
        }
      }
    }

    const totalDist = dist.get(endKey);
    if (totalDist === undefined || totalDist === Infinity) return null;

    const pathCoords: LngLat[] = [];
    const rawSteps: RouteStep[] = [];
    let cursor: string | undefined = endKey;
    while (cursor) {
      const coord = this.nodes.get(cursor);
      if (coord) pathCoords.unshift(coord);
      const stepInfo = prev.get(cursor);
      if (stepInfo) {
        rawSteps.unshift({
          pathName: stepInfo.edgeName,
          distanceMeters: stepInfo.edgeDist,
        });
        cursor = stepInfo.node;
      } else {
        cursor = undefined;
      }
    }

    // Ardışık aynı isimli yol segmentlerini birleştir
    const mergedSteps: RouteStep[] = [];
    for (const step of rawSteps) {
      const last = mergedSteps[mergedSteps.length - 1];
      if (last && last.pathName === step.pathName) {
        last.distanceMeters += step.distanceMeters;
      } else {
        mergedSteps.push({ ...step });
      }
    }

    const roundedSteps = mergedSteps.map((s) => ({
      pathName: s.pathName,
      distanceMeters: Math.max(1, Math.round(s.distanceMeters)),
    }));

    const roundedDist = Math.round(totalDist);
    const estimatedWalkMinutes = Math.max(1, Math.round(roundedDist / 78));

    return {
      coordinates: pathCoords,
      distanceMeters: roundedDist,
      estimatedWalkMinutes,
      steps: roundedSteps,
      nearestStartDistanceMeters: Math.round(startMatch.distanceMeters),
    };
  }
}
