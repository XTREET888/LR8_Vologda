import { useState } from 'react';
import { latToTileY, lonToTileX, osmTileUrl } from './geo';
import { MAP_CENTER } from './Mapgl';

interface TileInfo {
    x: number;
    y: number;
    z: number;
    url: string;
}

export default function PanelTiles() {
    const [lon, setLon] = useState(String(MAP_CENTER[0]));
    const [lat, setLat] = useState(String(MAP_CENTER[1]));
    const [zoom, setZoom] = useState('14');
    const [tile, setTile] = useState<TileInfo | null>(null);
    const [error, setError] = useState('');

    function run() {
        setError('');
        const la = Number(lat);
        const lo = Number(lon);
        const z = Number(zoom);
        if (!Number.isFinite(la) || !Number.isFinite(lo) || !Number.isInteger(z) || z < 0 || z > 19) {
            setError('Проверьте координаты и масштаб (zoom 0..19)');
            setTile(null);
            return;
        }
        const x = lonToTileX(lo, z);
        const y = latToTileY(la, z);
        setTile({ x, y, z, url: osmTileUrl(x, y, z) });
    }

    return (
        <section className="panel">
            <h3>2. Тайлинг</h3>
            <div className="panel-hint">Координаты → номер тайла (x, y, z) и сам тайл 256×256</div>
            <div className="panel-row">
                <input className="panel-input" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="lat" />
                <input className="panel-input" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="lon" />
                <input
                    className="panel-input panel-input-sm"
                    value={zoom}
                    onChange={(e) => setZoom(e.target.value)}
                    placeholder="zoom"
                />
            </div>
            <button className="panel-btn" onClick={run}>
                Получить тайл
            </button>
            {error && <div className="panel-status">{error}</div>}
            {tile && (
                <>
                    <pre className="panel-out">{`Масштаб z: ${tile.z}\nТайл X: ${tile.x}\nТайл Y: ${tile.y}\nURL: ${tile.url}`}</pre>
                    <img className="panel-tile" src={tile.url} alt="tile" />
                </>
            )}
        </section>
    );
}
