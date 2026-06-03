import { GeoJSONGeometry, GeohashBounds, Position } from './geo';

interface Destroyable {
    destroy: () => void;
}

let overlays: Destroyable[] = [];

export function addOverlay<T extends Destroyable>(obj: T): T {
    overlays.push(obj);
    return obj;
}

export function clearOverlays(): void {
    overlays.forEach((o) => {
        try {
            o.destroy();
        } catch {
            // ignore
        }
    });
    overlays = [];
}

export interface PolygonStyle {
    color?: string;
    strokeColor?: string;
    strokeWidth?: number;
}

const DEFAULT_STYLE: PolygonStyle = {
    color: 'rgba(0, 145, 255, 0.25)',
    strokeColor: '#0091ff',
    strokeWidth: 3,
};

export function drawMarker(map: mapgl.Map, mapglApi: typeof mapgl, lon: number, lat: number): void {
    addOverlay(new mapglApi.Marker(map, { coordinates: [lon, lat] }));
}

export function drawGeometry(
    map: mapgl.Map,
    mapglApi: typeof mapgl,
    geometry: GeoJSONGeometry,
    style: PolygonStyle = DEFAULT_STYLE,
): void {
    if (geometry.type === 'Polygon') {
        addOverlay(new mapglApi.Polygon(map, { coordinates: geometry.coordinates, ...style }));
    } else if (geometry.type === 'MultiPolygon') {
        (geometry.coordinates as Position[][][]).forEach((polygon) => {
            addOverlay(new mapglApi.Polygon(map, { coordinates: polygon, ...style }));
        });
    } else if (geometry.type === 'LineString') {
        addOverlay(
            new mapglApi.Polyline(map, {
                coordinates: geometry.coordinates,
                color: style.strokeColor || '#0091ff',
                width: style.strokeWidth || 4,
            }),
        );
    }
}

export function drawRectangle(
    map: mapgl.Map,
    mapglApi: typeof mapgl,
    bounds: GeohashBounds,
    style: PolygonStyle = DEFAULT_STYLE,
): void {
    const ring: Position[] = [
        [bounds.lonMin, bounds.latMin],
        [bounds.lonMax, bounds.latMin],
        [bounds.lonMax, bounds.latMax],
        [bounds.lonMin, bounds.latMax],
        [bounds.lonMin, bounds.latMin],
    ];
    addOverlay(new mapglApi.Polygon(map, { coordinates: [ring], ...style }));
}

function collectPositions(coords: any, out: Position[]): void {
    if (typeof coords[0] === 'number') {
        out.push([coords[0], coords[1]]);
    } else {
        for (const c of coords) {
            collectPositions(c, out);
        }
    }
}

export function fitToGeometry(map: mapgl.Map, geometry: GeoJSONGeometry, padding = 60): void {
    const positions: Position[] = [];
    collectPositions(geometry.coordinates, positions);
    if (positions.length === 0) {
        return;
    }

    let minLon = positions[0][0];
    let maxLon = positions[0][0];
    let minLat = positions[0][1];
    let maxLat = positions[0][1];

    for (const [lon, lat] of positions) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
    }

    map.fitBounds(
        {
            southWest: [minLon, minLat],
            northEast: [maxLon, maxLat],
        },
        { padding: { top: padding, bottom: padding, left: padding, right: padding } },
    );
}

export function fitToBounds(map: mapgl.Map, bounds: GeohashBounds, padding = 60): void {
    map.fitBounds(
        {
            southWest: [bounds.lonMin, bounds.latMin],
            northEast: [bounds.lonMax, bounds.latMax],
        },
        { padding: { top: padding, bottom: padding, left: padding, right: padding } },
    );
}
