import { useRef, useState } from 'react';
import { Directions } from '@2gis/mapgl-directions';
import { useMapglContext } from './MapglContext';
import { geocode } from './twogis';
import { API_KEY } from './Mapgl';

export default function PanelRoute() {
    const { mapglInstance } = useMapglContext();
    const directionsRef = useRef<Directions | undefined>(undefined);
    const [from, setFrom] = useState('Вологда, площадь Революции');
    const [to, setTo] = useState('Вологда, улица Мира, 6');
    const [mode, setMode] = useState<'pedestrian' | 'car'>('pedestrian');
    const [status, setStatus] = useState('');
    const [output, setOutput] = useState('');

    async function run() {
        if (!mapglInstance) {
            return;
        }
        setStatus('Запрос...');
        setOutput('');
        try {
            const a = await geocode(from);
            const b = await geocode(to);

            if (!directionsRef.current) {
                directionsRef.current = new Directions(mapglInstance, { directionsApiKey: API_KEY });
            }
            directionsRef.current.clear();

            const points: [number, number][] = [
                [a.lon, a.lat],
                [b.lon, b.lat],
            ];

            if (mode === 'pedestrian') {
                directionsRef.current.pedestrianRoute({ points });
            } else {
                directionsRef.current.carRoute({ points });
            }

            mapglInstance.setCenter([(a.lon + b.lon) / 2, (a.lat + b.lat) / 2]);
            mapglInstance.setZoom(13);

            setStatus('Маршрут построен');
            setOutput(`От: ${a.name}\nДо: ${b.name}\nТип: ${mode === 'pedestrian' ? 'пешком' : 'на автомобиле'}`);
        } catch (e: any) {
            setStatus('Ошибка');
            setOutput(e.message);
        }
    }

    return (
        <section className="panel">
            <h3>4. Построение маршрута</h3>
            <div className="panel-hint">Маршрут между двумя адресами (2ГИС Routing)</div>
            <input className="panel-input" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Откуда" />
            <input className="panel-input" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Куда" />
            <select className="panel-input" value={mode} onChange={(e) => setMode(e.target.value as 'pedestrian' | 'car')}>
                <option value="pedestrian">Пешком</option>
                <option value="car">На автомобиле</option>
            </select>
            <button className="panel-btn" onClick={run}>
                Построить маршрут
            </button>
            <div className="panel-status">{status}</div>
            {output && <pre className="panel-out">{output}</pre>}
        </section>
    );
}
