export type Position = [number, number];

export interface GeoJSONGeometry {
    type: 'Point' | 'LineString' | 'Polygon' | 'MultiPolygon';
    coordinates: any;
}

export interface GeoJSONFeature {
    type: 'Feature';
    properties: Record<string, any>;
    geometry: GeoJSONGeometry;
}

export interface GeoJSONFeatureCollection {
    type: 'FeatureCollection';
    features: GeoJSONFeature[];
}

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export interface GeohashBounds {
    latMin: number;
    latMax: number;
    lonMin: number;
    lonMax: number;
}

export function encodeGeohash(lat: number, lon: number, precision = 9): string {
    let idx = 0;
    let bit = 0;
    let evenBit = true;
    let geohash = '';

    let latMin = -90;
    let latMax = 90;
    let lonMin = -180;
    let lonMax = 180;

    while (geohash.length < precision) {
        if (evenBit) {
            const lonMid = (lonMin + lonMax) / 2;
            if (lon >= lonMid) {
                idx = idx * 2 + 1;
                lonMin = lonMid;
            } else {
                idx = idx * 2;
                lonMax = lonMid;
            }
        } else {
            const latMid = (latMin + latMax) / 2;
            if (lat >= latMid) {
                idx = idx * 2 + 1;
                latMin = latMid;
            } else {
                idx = idx * 2;
                latMax = latMid;
            }
        }

        evenBit = !evenBit;

        if (++bit === 5) {
            geohash += BASE32[idx];
            bit = 0;
            idx = 0;
        }
    }

    return geohash;
}

export function decodeGeohashBounds(geohash: string): GeohashBounds {
    let evenBit = true;
    let latMin = -90;
    let latMax = 90;
    let lonMin = -180;
    let lonMax = 180;

    for (const ch of geohash.toLowerCase()) {
        const idx = BASE32.indexOf(ch);
        if (idx === -1) {
            throw new Error('Недопустимый символ в геохеше: ' + ch);
        }
        for (let n = 4; n >= 0; n--) {
            const bitN = (idx >> n) & 1;
            if (evenBit) {
                const lonMid = (lonMin + lonMax) / 2;
                if (bitN === 1) {
                    lonMin = lonMid;
                } else {
                    lonMax = lonMid;
                }
            } else {
                const latMid = (latMin + latMax) / 2;
                if (bitN === 1) {
                    latMin = latMid;
                } else {
                    latMax = latMid;
                }
            }
            evenBit = !evenBit;
        }
    }

    return { latMin, latMax, lonMin, lonMax };
}

export function decodeGeohash(geohash: string): { lat: number; lon: number; bounds: GeohashBounds } {
    const bounds = decodeGeohashBounds(geohash);
    return {
        lat: (bounds.latMin + bounds.latMax) / 2,
        lon: (bounds.lonMin + bounds.lonMax) / 2,
        bounds,
    };
}

export function geohashLevels(lat: number, lon: number, maxPrecision = 9): string[] {
    const out: string[] = [];
    for (let p = 1; p <= maxPrecision; p++) {
        out.push(encodeGeohash(lat, lon, p));
    }
    return out;
}

export function lonToTileX(lon: number, z: number): number {
    return Math.floor(((lon + 180) / 360) * Math.pow(2, z));
}

export function latToTileY(lat: number, z: number): number {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * Math.pow(2, z));
}

export function osmTileUrl(x: number, y: number, z: number): string {
    return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

function parseNested(s: string): any {
    let i = 0;

    function parseGroup(): any {
        const arr: any[] = [];
        i++;
        while (i < s.length) {
            const c = s[i];
            if (c === '(') {
                arr.push(parseGroup());
            } else if (c === ')') {
                i++;
                return arr;
            } else if (c === ',' || c === ' ') {
                i++;
            } else {
                const start = i;
                while (i < s.length && s[i] !== ',' && s[i] !== ')' && s[i] !== '(') {
                    i++;
                }
                const token = s.slice(start, i).trim();
                if (token) {
                    const parts = token.split(/\s+/).map(Number);
                    arr.push([parts[0], parts[1]]);
                }
            }
        }
        return arr;
    }

    while (i < s.length && s[i] !== '(') {
        i++;
    }
    return parseGroup();
}

export function wktToGeoJSON(wkt: string): GeoJSONGeometry {
    const trimmed = wkt.trim();
    const upper = trimmed.toUpperCase();
    const body = trimmed.slice(trimmed.indexOf('('));

    if (upper.startsWith('MULTIPOLYGON')) {
        return { type: 'MultiPolygon', coordinates: parseNested(body) };
    }
    if (upper.startsWith('POLYGON')) {
        return { type: 'Polygon', coordinates: parseNested(body) };
    }
    if (upper.startsWith('LINESTRING')) {
        return { type: 'LineString', coordinates: parseNested(body) };
    }
    if (upper.startsWith('POINT')) {
        const flat = parseNested(body);
        return { type: 'Point', coordinates: flat[0] };
    }
    throw new Error('Неподдерживаемая WKT-геометрия: ' + upper.slice(0, 20));
}
