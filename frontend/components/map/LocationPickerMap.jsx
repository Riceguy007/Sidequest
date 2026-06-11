'use client';
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pickerIcon = new L.DivIcon({
  className: 'picker-icon',
  html: `<div style="background-color: #a855f7; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(168,85,247,0.8);"></div>`,
  iconSize: [18,18],
  iconAnchor: [9,9]
});

function MapEvents({ onLocationSelected }) {
  useMapEvents({
    click(e) {
      onLocationSelected([e.latlng.lat, e.latlng.lng]);
    }
  });
  return null;
}

export default function LocationPickerMap({ initialLocation, onLocationChange }) {
  const [loc, setLoc] = useState(initialLocation || [28.7041, 77.1025]);

  useEffect(() => {
    // If it's a new initial location, update map state
    if (initialLocation && initialLocation.length === 2 && !isNaN(initialLocation[0])) {
      setLoc(initialLocation);
    }
  }, [initialLocation]);

  return (
    <div className="h-full w-full bg-gray-900 isolate relative z-0 relative">
      <MapContainer center={loc} zoom={16} style={{ height: '100%', width: '100%', background: '#0a0a0a' }} zoomControl={false}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; CARTO'
        />
        <MapEvents onLocationSelected={(newLoc) => {
          setLoc(newLoc);
          if (onLocationChange) onLocationChange(newLoc);
        }} />
        <Marker position={loc} icon={pickerIcon} />
      </MapContainer>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] pointer-events-none">
         <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-white shadow-xl flex items-center gap-2">
            Tap anywhere to move pin
         </div>
      </div>
    </div>
  );
}
