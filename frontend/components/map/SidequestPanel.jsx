'use client';
import { Zap, Navigation } from 'lucide-react';

function getDistance(loc1, loc2) {
  if (!loc1 || !loc2) return Infinity;
  const R = 6371000;
  const dLat = ((loc2[0] - loc1[0]) * Math.PI) / 180;
  const dLon = ((loc2[1] - loc1[1]) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos((loc1[0] * Math.PI) / 180) *
    Math.cos((loc2[0] * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function SidequestPanel({ orders, userLocation, onAccept }) {
  if (!orders.length) return null;

  // Score each order: distance weighted (nearby = higher score)
  const scored = orders
    .map((order, i) => {
      const offsetLat = Math.sin(i * 100) * 0.005;
      const offsetLng = Math.cos(i * 100) * 0.005;
      const orderPos = userLocation
        ? [userLocation[0] + offsetLat, userLocation[1] + offsetLng]
        : null;
      const dist = getDistance(userLocation, orderPos);
      return { ...order, dist };
    })
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 3);

  return (
    <div className="absolute top-24 right-4 z-[999] w-72 space-y-2">
      <p className="text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-2 px-1">
        🎯 SideQuests Near You
      </p>
      {scored.map((order) => (
        <div
          key={order.id}
          className="bg-gray-900/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl hover:border-purple-500/30 transition-all"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-[9px] text-gray-500 font-mono uppercase tracking-widest mb-0.5">
                @{order.orderer?.username || 'anonymous'}
              </p>
              <p className="font-extrabold text-white truncate text-sm">{order.itemDescription}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="font-black text-purple-400 text-lg leading-none">₹{order.suggestedPrice}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-gray-500">
              <Navigation size={11} />
              <span className="text-[10px] font-mono">
                {order.dist < 1000
                  ? `${Math.round(order.dist)}m away`
                  : `${(order.dist / 1000).toFixed(1)}km away`}
              </span>
            </div>
            <button
              onClick={() => onAccept(order)}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg transition-all active:scale-95"
            >
              <Zap size={11} />
              Accept
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
