import { useState } from 'react';
import { useMapglContext } from './MapglContext';
import { decodeGeohashBounds, encodeGeohash, geohashLevels } from './geo';
import { MAP_CENTER } from './Mapgl';
import { clearOverlays, drawRectangle, fitToBounds } from './mapDraw';

export default function PanelGeohash() {
    const { mapgl, mapglInstance } = useMapglContext();
    const [lon, setLon] = useState(String(MAP_CENTER[0]));
    const [lat, setLat] = useState(String(MAP_CENTER[1]));
    const [precision, setPrecision] = useState('8');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');

    function run() {
        setError('');
        setOutput('');
        const la = Number(lat);
        const lo = Number(lon);
        const p = Number(precision);
        if (!Number.isFinite(la) || !Number.isFinite(lo) || !Number.isInteger(p) || p < 1 || p > 12) {
            setError('Проверьте координаты и точность (1..12)');
            return;
        }
        if (!mapgl || !mapglInstance) {
            return;
        }

        const hash = encodeGeohash(la, lo, p);
        const levels = geohashLevels(la, lo, p);
        const bounds = decodeGeohashBounds(hash);

        clearOverlays();
        drawRectangle(mapglInstance, mapgl, bounds, {
            color: 'rgba(255, 140, 0, 0.25)',
            strokeColor: '#ff8c00',
            strokeWidth: 3,
        });
        fitToBounds(mapglInstance, bounds);

        const table = levels.map((h, i) => `${i + 1}: ${h}`).join('\n');
        setOutput(`Геохеш (точность ${p}): ${hash}\n\nПо уровням точности:\n${table}`);
    }

    return (
        <section className="panel">
            <h3>3. Геохеш</h3>
            <div className="panel-hint">Координаты → геохеш, ячейка рисуется на карте</div>
            <div className="panel-row">
                <input className="panel-input" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="lat" />
                <input className="panel-input" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="lon" />
                <input
                    className="panel-input panel-input-sm"
                    value={precision}
                    onChange={(e) => setPrecision(e.target.value)}
                    placeholder="точн."
                />
            </div>
            <button className="panel-btn" onClick={run}>
                Построить геохеш
            </button>
            {error && <div className="panel-status">{error}</div>}
            {output && <pre className="panel-out">{output}</pre>}
        </section>
    );
}
