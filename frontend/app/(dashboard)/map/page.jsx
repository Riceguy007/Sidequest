'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSocket } from '@/hooks/useSocket';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useRouter } from 'next/navigation';
import SidequestPanel from '@/components/map/SidequestPanel';

const MapView = dynamic(() => import('@/components/map/MapView'), { ssr: false });

export default function MapPage() {
  const [user, setUser]     = useState(null);
  const [orders, setOrders] = useState([]);
  const [otpAlert, setOtpAlert] = useState(null);
  const router = useRouter();
  const { location: userLoc } = useGeolocation();

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) { router.push('/login'); return; }
    setUser(JSON.parse(raw));

    fetch('http://localhost:4000/api/orders', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setOrders(d); })
      .catch(console.error);
  }, [router]);

  const socket = useSocket(user?.id);

  useEffect(() => {
    if (!socket) return;

    socket.on('new_order', (newOrder) => {
      setOrders((prev) => [...prev, newOrder]);
    });

    socket.on('order_accepted', ({ orderId }) => {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    });

    // Private notification — orderer receives OTP
    socket.on('order_update', (update) => {
      if (update.type === 'ACCEPTED' && update.otp) {
        setOtpAlert({
          message: update.message,
          otp: update.otp,
        });
      }
    });
  }, [socket]);

  const handleAccept = async (order) => {
    try {
      const res = await fetch(`http://localhost:4000/api/orders/${order.id}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error); return; }
      alert(`SideQuest accepted! Head to: ${order.dropLocation}`);
    } catch (err) {
      alert('Failed to accept order');
    }
  };

  return (
    <div className="h-screen w-full bg-gray-950 flex flex-col overflow-hidden relative">

      {/* Top Left Branding */}
      <div className="absolute top-8 left-4 z-[999]">
        <div className="bg-black/40 backdrop-blur-3xl border border-white/5 rounded-2xl px-5 py-3 shadow-2xl">
          <h1 className="text-xl font-black bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">SideQuest</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
              {orders.length} quest{orders.length !== 1 ? 's' : ''} active
            </p>
          </div>
        </div>
      </div>

      {/* Nearby SideQuests Panel */}
      <SidequestPanel orders={orders} userLocation={userLoc} onAccept={handleAccept} />

      {/* OTP Notification Overlay */}
      {otpAlert && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-900 border border-purple-500/30 rounded-3xl p-8 mx-6 text-center shadow-2xl shadow-purple-900/30 max-w-xs w-full">
            <div className="text-4xl mb-4">🎯</div>
            <p className="text-lg font-black text-white mb-1">SideQuest Accepted!</p>
            <p className="text-gray-400 text-sm mb-6">{otpAlert.message}</p>
            <div className="bg-black/50 rounded-2xl py-5 mb-6">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Your OTP</p>
              <p className="text-5xl font-black tracking-widest text-purple-400 font-mono">{otpAlert.otp}</p>
              <p className="text-[10px] text-gray-600 mt-2">Show this to the deliverer</p>
            </div>
            <button
              onClick={() => setOtpAlert(null)}
              className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Full-screen map */}
      <div className="flex-grow w-full">
        <MapView orders={orders} userLocation={userLoc} onOrderClick={handleAccept} />
      </div>

      {/* Post SideQuest FAB */}
      <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-[999]">
        <button
          onClick={() => router.push('/orders/new')}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black px-10 py-4 rounded-full shadow-[0_10px_40px_rgba(139,92,246,0.35)] hover:shadow-[0_10px_50px_rgba(139,92,246,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 tracking-widest uppercase text-sm border border-white/10"
        >
          + Post SideQuest
        </button>
      </div>
    </div>
  );
}
