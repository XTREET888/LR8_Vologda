import { useState } from 'react';
import { useMapglContext } from './MapglContext';
import { geocode } from './twogis';
import { clearOverlays, drawMarker } from './mapDraw';

export default function PanelGeocoder() {
    const { mapgl, mapglInstance } = useMapglContext();
    const [address, setAddress] = useState('Вологда, улица Мира, 6');
    const [status, setStatus] = useState('');
    const [output, setOutput] = useState('');

    async function run() {
        if (!mapgl || !mapglInstance) {
            return;
        }
        setStatus('Запрос...');
        setOutput('');
        try {
            const r = await geocode(address);
            clearOverlays();
            drawMarker(mapglInstance, mapgl, r.lon, r.lat);
            mapglInstance.setCenter([r.lon, r.lat]);
            mapglInstance.setZoom(16);
            setStatus('Готово');
            setOutput(`Адрес: ${r.name}\nТип объекта: ${r.type}\nШирота (lat): ${r.lat}\nДолгота (lon): ${r.lon}`);
        } catch (e: any) {
            setStatus('Ошибка');
            setOutput(e.message);
        }
    }

    return (
        <section className="panel">
            <h3>1. Геокодинг</h3>
            <div className="panel-hint">Адрес → координаты (2ГИС Geocoder API)</div>
            <input
                className="panel-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Введите адрес"
            />
            <button className="panel-btn" onClick={run}>
                Найти координаты
            </button>
            <div className="panel-status">{status}</div>
            {output && <pre className="panel-out">{output}</pre>}
        </section>
    );
}
