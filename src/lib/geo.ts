// Geospatial helpers for working with polylines and proximity checks.
// Designed for small-distance (<= tens of km) computations on WGS84.
// Approximations are chosen for speed on mobile; sufficient for 5 km proximity checks.

export type LatLng = { lat: number; lng: number };

// Mean Earth radius in meters (WGS84)
const R = 6371008.8;

/**
 * Decode a Google encoded polyline into an array of LatLng.
 * Source: https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 */
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b: number;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({ lat: lat * 1e-5, lng: lng * 1e-5 });
  }

  return points;
}

/**
 * Haversine distance between two LatLng points in meters.
 */
export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const φ1 = toRad(a.lat);
  const φ2 = toRad(b.lat);
  const Δφ = toRad(b.lat - a.lat);
  const Δλ = toRad(b.lng - a.lng);

  const sinΔφ = Math.sin(Δφ / 2);
  const sinΔλ = Math.sin(Δλ / 2);

  const h = sinΔφ * sinΔφ + Math.cos(φ1) * Math.cos(φ2) * sinΔλ * sinΔλ;

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Convert meters to kilometers with two decimals precision.
 */
export function metersToKilometers(meters: number, fractionDigits = 2): number {
  return Number((meters / 1000).toFixed(fractionDigits));
}

/**
 * Compute the minimum distance (in meters) from a point to a path (polyline).
 * Uses an equirectangular projection approximation, good for short segments.
 */
export function minDistanceToPathMeters(point: LatLng, path: LatLng[]): number {
  if (!path || path.length === 0) return Number.POSITIVE_INFINITY;
  if (path.length === 1) return haversineDistanceMeters(point, path[0]);

  let minDist = Number.POSITIVE_INFINITY;

  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const dist = distancePointToSegmentApprox(point, a, b);
    if (dist < minDist) {
      minDist = dist;
    }
  }

  return minDist;
}

/**
 * Check if a point lies within a threshold (meters) of a path.
 */
export function isPointWithinDistanceOfPath(
  point: LatLng,
  path: LatLng[],
  thresholdMeters: number,
): boolean {
  if (thresholdMeters <= 0) return false;
  return minDistanceToPathMeters(point, path) <= thresholdMeters;
}

// -- Path utilities --

/**
 * Total path length in meters using haversine segment sums.
 */
export function pathLengthMeters(path: LatLng[]): number {
  if (!path || path.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += haversineDistanceMeters(path[i], path[i + 1]);
  }
  return total;
}

/**
 * Trim a path so it starts at a given fraction (0-1) of its total length.
 * Useful for ignoring the first portion of a route (e.g., first 30%).
 */
export function trimPathFromFraction(
  path: LatLng[],
  startFraction: number,
): LatLng[] {
  if (!path || path.length < 2) return path;
  const clamped = Math.min(1, Math.max(0, startFraction));
  if (clamped === 0) return path;
  if (clamped === 1) return [path[path.length - 1]];

  const total = pathLengthMeters(path);
  if (total === 0) return path;
  const target = total * clamped;

  let walked = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const seg = haversineDistanceMeters(a, b);
    if (walked + seg >= target) {
      const remaining = target - walked;
      const t = seg === 0 ? 0 : remaining / seg;
      const interp: LatLng = {
        lat: a.lat + (b.lat - a.lat) * t,
        lng: a.lng + (b.lng - a.lng) * t,
      };
      return [interp, ...path.slice(i + 1)];
    }
    walked += seg;
  }
  return [path[path.length - 1]];
}

// -- Internal helpers --

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Approximate distance from point P to segment AB using equirectangular projection.
 * Fast and accurate enough for sub-50km checks.
 */
function distancePointToSegmentApprox(p: LatLng, a: LatLng, b: LatLng): number {
  // Convert to radians
  const φp = toRad(p.lat);
  const λp = toRad(p.lng);
  const φa = toRad(a.lat);
  const λa = toRad(a.lng);
  const φb = toRad(b.lat);
  const λb = toRad(b.lng);

  // Equirectangular projection centered between A and B
  const φm = (φa + φb) / 2;
  const xP = (λp - λa) * Math.cos(φm);
  const yP = φp - φa;
  const xB = (λb - λa) * Math.cos(φm);
  const yB = φb - φa;

  const dot = xP * xB + yP * yB;
  const lenSq = xB * xB + yB * yB;

  // If A and B are identical, fallback to distance to A
  if (lenSq === 0) {
    return haversineDistanceMeters(p, a);
  }

  // Projection factor t on segment
  const t = Math.max(0, Math.min(1, dot / lenSq));

  // Closest point on segment in projected space
  const xProj = t * xB;
  const yProj = t * yB;

  const dx = xP - xProj;
  const dy = yP - yProj;

  // Convert planar distance back to meters
  const planarMeters = Math.sqrt(dx * dx + dy * dy) * R;

  // Guard against tiny numeric noise
  return Math.max(0, planarMeters);
}

/**
 * Parse a LINESTRING WKT (optionally with SRID prefix) into LatLng points.
 * Expected order inside LINESTRING is "lng lat" pairs, matching our WKT writer.
 */
export function parseWktLineString(wkt?: string | null): LatLng[] {
  if (!wkt) return [];
  const trimmed = wkt.trim();
  const lineStringStart = trimmed.indexOf("LINESTRING");
  if (lineStringStart === -1) return [];
  const firstParen = trimmed.indexOf("(", lineStringStart);
  const lastParen = trimmed.lastIndexOf(")");
  if (firstParen === -1 || lastParen === -1 || lastParen <= firstParen)
    return [];
  const body = trimmed.slice(firstParen + 1, lastParen);
  return body
    .split(",")
    .map((segment) => segment.trim())
    .map((segment) => segment.split(/\s+/).map(Number))
    .filter(
      (pair) => pair.length === 2 && pair.every((n) => Number.isFinite(n)),
    )
    .map(([lng, lat]) => ({ lat, lng }));
}

/**
 * Get route path points from either an encoded polyline or WKT linestring.
 * Prefers encoded polyline when available.
 */
export function routePathFromEncodedOrWkt({
  encodedPolyline,
  wktLinestring,
}: {
  encodedPolyline?: string | null;
  wktLinestring?: string | null;
}): LatLng[] {
  const looksLikeWkt = encodedPolyline?.toUpperCase().includes("LINESTRING");
  if (encodedPolyline && !looksLikeWkt) {
    const decoded = decodePolyline(encodedPolyline);
    if (decoded.length) return decoded;
  }
  return parseWktLineString(
    wktLinestring ?? (looksLikeWkt ? encodedPolyline : undefined),
  );
}
