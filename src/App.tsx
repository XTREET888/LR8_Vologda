import './App.css';
import Mapgl from './Mapgl';
import { MapglContextProvider } from './MapglContext';
import PanelGeocoder from './PanelGeocoder';
import PanelTiles from './PanelTiles';
import PanelGeohash from './PanelGeohash';
import PanelRoute from './PanelRoute';
import PanelIsochrone from './PanelIsochrone';
import PanelDelivery from './PanelDelivery';

function App() {
    return (
        <MapglContextProvider>
            <div className="App">
                <aside className="App-sidebar">
                    <h2 className="App-title">ЛР8 — Геоинформационные API</h2>
                    <div className="App-subtitle">Город: Вологда · Вариант 1</div>
                    <PanelDelivery />
                    <PanelGeocoder />
                    <PanelTiles />
                    <PanelGeohash />
                    <PanelRoute />
                    <PanelIsochrone />
                </aside>
                <main className="App-map-container">
                    <Mapgl />
                </main>
            </div>
        </MapglContextProvider>
    );
}

export default App;
