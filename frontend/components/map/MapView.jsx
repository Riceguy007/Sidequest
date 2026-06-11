'use client';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Box } from 'lucide-react';


export default function MapView({ orders, userLocation, onOrderClick }) {
  if (!userLocation) return <div className="h-full w-full flex items-center justify-center bg-gray-950 border border-gray-900 rounded-2xl animate-pulse"><p className="text-gray-500 font-mono tracking-widest uppercase text-sm">Acquiring GPS Signal...</p></div>

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-0 isolate relative">
      <MapContainer center={userLocation} zoom={15} style={{ height: '100%', width: '100%', background: '#0a0a0a' }} zoomControl={false}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        
        {/* User Location */}
        <Marker position={userLocation} icon={new L.DivIcon({
            className: 'user-icon', 
            html: `<div style="background-color: #3b82f6; width: 14px; height: 14px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(59,130,246,0.8);"></div>`, 
            iconSize: [14,14],
            iconAnchor: [7,7]
          })} 
        />

        {/* Orders/SideQuests */}
        {orders.map((order, i) => {
          // For demo precision, scatter them around user location based on order id
          const offsetLat = (Math.sin(i * 100) * 0.005);
          const offsetLng = (Math.cos(i * 100) * 0.005);
          const pos = [userLocation[0] + offsetLat, userLocation[1] + offsetLng];
          
          const avatar = order.orderer?.username ? order.orderer.username.charAt(0).toUpperCase() : '?';
          
          const orderIcon = new L.DivIcon({
            className: 'custom-icon bg-transparent border-0',
            html: `<div style="width: 36px; height: 36px; background: linear-gradient(135deg, #a855f7, #ec4899); border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 5px 15px rgba(236,72,153,0.5); border: 2px solid white; cursor: pointer;">
                     <span style="transform: rotate(45deg); color: white; font-weight: 900; font-size: 16px;">${avatar}</span>
                   </div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 36]
          });

          return (
            <Marker key={order.id} position={pos} icon={orderIcon} eventHandlers={{ click: () => onOrderClick(order) }}>
              <Popup className="sidequest-popup">
                 <div className="px-4 py-3 bg-gray-900/95 backdrop-blur-xl border border-gray-800 text-white rounded-xl shadow-2xl min-w-[200px]">
                    <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Requested by {order.orderer?.username}</p>
                    <p className="font-extrabold text-xl mb-1 text-white">{order.itemDescription}</p>
                    <p className="text-purple-400 font-black text-2xl mb-3 tracking-tight">₹{order.suggestedPrice}</p>
                    <button className="bg-white hover:bg-gray-200 text-black text-xs font-black py-2.5 px-4 rounded-lg w-full transition-transform active:scale-95 uppercase tracking-wider">Accept SideQuest</button>
                 </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  );
}
