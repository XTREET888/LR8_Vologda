import { useEffect } from 'react';
import { load } from '@2gis/mapgl';
import { useMapglContext } from './MapglContext';
import { MapWrapper } from './MapWrapper';

export const API_KEY = '48a29c05-2126-44e6-b5b2-a9377642b09b';
export const MAP_STYLE = 'f6706583-8b7b-4e81-b1dd-32ab484ec2a5';
export const MAP_CENTER: [number, number] = [39.8915, 59.2181];
export const VOLOGDA_NAME = 'Вологда';
export const DEFAULT_ZOOM = 12;

export default function Mapgl() {
    const { setMapglContext } = useMapglContext();

    useEffect(() => {
        let map: mapgl.Map | undefined = undefined;

        load().then((mapgl) => {
            map = new mapgl.Map('map-container', {
                center: MAP_CENTER,
                zoom: DEFAULT_ZOOM,
                key: API_KEY,
                style: MAP_STYLE,
            });

            setMapglContext({
                mapglInstance: map,
                mapgl,
            });
        });

        return () => {
            map && map.destroy();
            setMapglContext({ mapglInstance: undefined, mapgl: undefined });
        };
    }, [setMapglContext]);

    return <MapWrapper />;
}
