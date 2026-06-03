import { API_KEY } from './Mapgl';
import { GeoJSONGeometry, wktToGeoJSON } from './geo';

export interface GeocodeResult {
    lat: number;
    lon: number;
    name: string;
    type: string;
}

export async function geocode(query: string): Promise<GeocodeResult> {
    const q = query.trim();
    if (!q) {
        throw new Error('Пустой адрес');
    }

    const url =
        'https://catalog.api.2gis.com/3.0/items/geocode' +
        `?q=${encodeURIComponent(q)}` +
        '&fields=items.point' +
        `&key=${API_KEY}`;

    const res = await fetch(url);
    if (res.status === 404) {
        throw new Error('Адрес не найден: ' + q);
    }
    if (!res.ok) {
        throw new Error('Геокодер вернул ошибку HTTP ' + res.status);
    }

    const data = await res.json();
    const items = data?.result?.items;
    if (!items || items.length === 0) {
        throw new Error('Адрес не найден: ' + q);
    }

    const item = items[0];
    if (!item.point) {
        throw new Error('У найденного объекта нет координат: ' + q);
    }

    return {
        lat: item.point.lat,
        lon: item.point.lon,
        name: item.full_name || item.address_name || q,
        type: item.type || 'unknown',
    };
}

export type IsochroneTransport = 'walking' | 'driving' | 'bicycle' | 'public_transport';

export async function isochrone(
    lat: number,
    lon: number,
    durationMinutes: number,
    transport: IsochroneTransport = 'walking',
): Promise<GeoJSONGeometry> {
    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
        throw new Error('Время должно быть положительным числом минут');
    }
    if (durationMinutes > 60) {
        throw new Error('Максимум 60 минут (ограничение Isochrone API — 3600 секунд)');
    }

    const url = `https://routing.api.2gis.com/isochrone/2.0.0?key=${API_KEY}`;

    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            start: { lat, lon },
            durations: [Math.round(durationMinutes * 60)],
            reverse: false,
            transport,
        }),
    });

    if (!res.ok) {
        throw new Error('Isochrone API вернул ошибку HTTP ' + res.status);
    }

    const data = await res.json();
    const iso = data?.isochrones?.[0];
    if (!iso || !iso.geometry) {
        throw new Error('Зона не построена (пустой ответ Isochrone API)');
    }

    return wktToGeoJSON(iso.geometry);
}
