import { useState } from 'react';
import { useMapglContext } from './MapglContext';
import { isochrone, IsochroneTransport } from './twogis';
import { MAP_CENTER } from './Mapgl';
import { clearOverlays, drawGeometry, drawMarker, fitToGeometry } from './mapDraw';

export default function PanelIsochrone() {
    const { mapgl, mapglInstance } = useMapglContext();
    const [lon, setLon] = useState(String(MAP_CENTER[0]));
    const [lat, setLat] = useState(String(MAP_CENTER[1]));
    const [minutes, setMinutes] = useState('15');
    const [transport, setTransport] = useState<IsochroneTransport>('walking');
    const [status, setStatus] = useState('');
    const [output, setOutput] = useState('');

    async function run() {
        if (!mapgl || !mapglInstance) {
            return;
        }
        const la = Number(lat);
        const lo = Number(lon);
        const m = Number(minutes);
        if (!Number.isFinite(la) || !Number.isFinite(lo)) {
            setStatus('Ошибка');
            setOutput('Проверьте координаты');
            return;
        }
        setStatus('Запрос...');
        setOutput('');
        try {
            const zone = await isochrone(la, lo, m, transport);
            clearOverlays();
            drawMarker(mapglInstance, mapgl, lo, la);
            drawGeometry(mapglInstance, mapgl, zone);
            fitToGeometry(mapglInstance, zone);
            setStatus('Зона построена');
            setOutput(`Тип геометрии: ${zone.type}\nВремя: ${m} мин\nСпособ: ${transport}`);
        } catch (e: any) {
            setStatus('Ошибка');
            setOutput(e.message);
        }
    }

    return (
        <section className="panel">
            <h3>5. Изохрона</h3>
            <div className="panel-hint">Зона достижимости за N минут (2ГИС Isochrone API)</div>
            <div className="panel-row">
                <input className="panel-input" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="lat" />
                <input className="panel-input" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="lon" />
                <input
                    className="panel-input panel-input-sm"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    placeholder="мин"
                />
            </div>
            <select
                className="panel-input"
                value={transport}
                onChange={(e) => setTransport(e.target.value as IsochroneTransport)}
            >
                <option value="walking">Пешком</option>
                <option value="driving">На автомобиле</option>
                <option value="bicycle">На велосипеде</option>
                <option value="public_transport">Общественный транспорт</option>
            </select>
            <button className="panel-btn" onClick={run}>
                Построить изохрону
            </button>
            <div className="panel-status">{status}</div>
            {output && <pre className="panel-out">{output}</pre>}
        </section>
    );
}
