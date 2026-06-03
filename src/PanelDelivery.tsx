import { useState } from 'react';
import { useMapglContext } from './MapglContext';
import { geocode, isochrone } from './twogis';
import { GeoJSONFeatureCollection } from './geo';
import { clearOverlays, drawGeometry, drawMarker, fitToGeometry } from './mapDraw';

function downloadGeoJSON(name: string, text: string) {
    const blob = new Blob([text], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
}

export default function PanelDelivery() {
    const { mapgl, mapglInstance } = useMapglContext();
    const [address, setAddress] = useState('Вологда, улица Мира, 6');
    const [minutes, setMinutes] = useState('15');
    const [status, setStatus] = useState('');
    const [geojson, setGeojson] = useState('');

    async function run() {
        if (!mapgl || !mapglInstance) {
            return;
        }
        setGeojson('');

        const m = Number(minutes);
        if (!Number.isFinite(m) || m <= 0) {
            setStatus('Ошибка: время должно быть положительным числом');
            return;
        }
        if (m > 60) {
            setStatus('Ошибка: максимум 60 минут');
            return;
        }

        setStatus('Геокодирую адрес ресторана...');
        try {
            const restaurant = await geocode(address);

            setStatus('Строю зону доставки...');
            const zone = await isochrone(restaurant.lat, restaurant.lon, m, 'walking');

            const fc: GeoJSONFeatureCollection = {
                type: 'FeatureCollection',
                features: [
                    {
                        type: 'Feature',
                        properties: {
                            role: 'restaurant',
                            address: restaurant.name,
                            minutes: m,
                        },
                        geometry: {
                            type: 'Point',
                            coordinates: [restaurant.lon, restaurant.lat],
                        },
                    },
                    {
                        type: 'Feature',
                        properties: {
                            role: 'delivery_zone',
                            transport: 'walking',
                            minutes: m,
                            city: 'Вологда',
                        },
                        geometry: zone,
                    },
                ],
            };

            clearOverlays();
            drawGeometry(mapglInstance, mapgl, zone, {
                color: 'rgba(46, 204, 113, 0.3)',
                strokeColor: '#1e8449',
                strokeWidth: 3,
            });
            drawMarker(mapglInstance, mapgl, restaurant.lon, restaurant.lat);
            fitToGeometry(mapglInstance, zone);

            setStatus(`Готово: зона пешей доставки за ${m} мин из «${restaurant.name}»`);
            setGeojson(JSON.stringify(fc, null, 2));
        } catch (e: any) {
            setStatus('Ошибка: ' + e.message);
        }
    }

    return (
        <section className="panel panel-main">
            <h3>★ Вариант 1 — Зона доставки</h3>
            <div className="panel-hint">Адрес ресторана + время → GeoJSON зоны пешей доставки</div>
            <input
                className="panel-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Адрес ресторана"
            />
            <input
                className="panel-input"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="Время доставки, мин"
            />
            <button className="panel-btn panel-btn-main" onClick={run}>
                Построить зону доставки
            </button>
            <div className="panel-status">{status}</div>
            {geojson && (
                <>
                    <div className="panel-actions">
                        <button className="panel-btn" onClick={() => downloadGeoJSON('delivery_zone.geojson', geojson)}>
                            Скачать GeoJSON
                        </button>
                        <a className="panel-link" href="https://geojson.io" target="_blank" rel="noreferrer">
                            Открыть geojson.io
                        </a>
                    </div>
                    <pre className="panel-out panel-out-tall">{geojson}</pre>
                </>
            )}
        </section>
    );
}
