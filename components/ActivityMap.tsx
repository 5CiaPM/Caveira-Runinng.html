
import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Coordinate } from '../types';

interface ActivityMapProps {
  path: Coordinate[];
  isTracking: boolean;
}

// Fix for default marker icons in Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const RecenterMap: React.FC<{ coords: Coordinate }> = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView([coords.lat, coords.lng], map.getZoom());
    }
  }, [coords, map]);
  return null;
};

const ActivityMap: React.FC<ActivityMapProps> = ({ path, isTracking }) => {
  const lastCoord = path[path.length - 1];
  const center: [number, number] = lastCoord ? [lastCoord.lat, lastCoord.lng] : [-23.5505, -46.6333]; // Default SP
  
  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden border border-zinc-800 dark-map">
      <MapContainer 
        center={center} 
        zoom={16} 
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {path.length > 1 && (
          <Polyline 
            positions={path.map(c => [c.lat, c.lng])} 
            color="#39FF14" 
            weight={5}
            opacity={0.8}
          />
        )}
        {lastCoord && (
          <>
            <Marker position={[lastCoord.lat, lastCoord.lng]} />
            <RecenterMap coords={lastCoord} />
          </>
        )}
      </MapContainer>
      
      {!isTracking && path.length === 0 && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-[1000] flex items-center justify-center p-6 text-center">
          <p className="text-zinc-400 font-medium">Aguardando sinal de GPS...</p>
        </div>
      )}
    </div>
  );
};

export default ActivityMap;
