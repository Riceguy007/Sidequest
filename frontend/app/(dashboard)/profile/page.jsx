'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Star, Shield, LogOut, Edit2, Package } from 'lucide-react';

const BADGES = [
  { label: 'Cashback',     min: 100,  icon: '💳', color: 'from-blue-500 to-cyan-500'   },
  { label: 'Gift Card',    min: 500,  icon: '🎁', color: 'from-purple-500 to-pink-500' },
  { label: 'Semester Pass',min: 1000, icon: '🎓', color: 'from-yellow-500 to-orange-500'},
];

function PointsBar({ points }) {
  const nextTier = BADGES.find((b) => points < b.min) || BADGES[BADGES.length - 1];
  const prev = BADGES[BADGES.indexOf(nextTier) - 1];
  const from = prev ? prev.min : 0;
  const pct = Math.min(100, ((points - from) / (nextTier.min - from)) * 100);

  return (
    <div className="mt-4">
      <div className="flex justify-between text-[10px] text-gray-500 font-mono mb-1.5">
        <span>{points} pts</span>
        <span>{nextTier.min} pts — {nextTier.label}</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) { router.push('/login'); return; }
    setUser(JSON.parse(raw));

    fetch('http://localhost:4000/api/orders/me', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setMyOrders(d); })
      .catch(console.error);
  }, [router]);

  const logout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const cancelOrder = async (orderId) => {
    if (!confirm("Are you sure you want to cancel this SideQuest?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error);
        return;
      }
      setMyOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'CANCELLED' } : o));
    } catch (e) {
      alert("Failed to cancel order");
    }
  };

  if (!user) return null;

  const earnedBadges = BADGES.filter((b) => user.points >= b.min);
  const rating = user.ratingCount > 0
    ? (user.ratingTotal / user.ratingCount).toFixed(1)
    : '—';

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-32">
      {/* Hero */}
      <div className="relative px-6 pt-14 pb-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.12),transparent_60%)]" />
        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-5xl font-black shadow-2xl shadow-purple-900/40 mb-4">
            {user.username[0].toUpperCase()}
          </div>
          <h2 className="text-3xl font-black tracking-tight">{user.username}</h2>
          <p className="text-gray-500 text-sm mt-1">Campus Quester</p>

          {/* Stats row */}
          <div className="flex gap-6 mt-6">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <Zap size={15} className="text-yellow-400" />
                <span className="font-black text-xl">{user.points}</span>
              </div>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">Points</span>
            </div>
            <div className="w-px bg-white/10" />
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <Star size={15} className="text-yellow-400" />
                <span className="font-black text-xl">{rating}</span>
              </div>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">Rating</span>
            </div>
            <div className="w-px bg-white/10" />
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <Shield size={15} className="text-green-400" />
                <span className="font-black text-xl">{user.violationsCount ?? 0}</span>
              </div>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">Violations</span>
            </div>
          </div>

          {/* Points bar */}
          <div className="w-full mt-2">
            <PointsBar points={user.points} />
          </div>
        </div>
      </div>

      <div className="px-6 space-y-5">
        {/* Badges */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Earned Badges</p>
          {earnedBadges.length === 0 ? (
            <p className="text-gray-600 text-sm text-center py-4">Complete SideQuests to unlock badges!</p>
          ) : (
            <div className="flex gap-4 flex-wrap">
              {earnedBadges.map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-2">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${b.color} flex items-center justify-center text-2xl shadow-lg`}>
                    {b.icon}
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold text-center">{b.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* UPI ID */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">UPI ID</p>
          <div className="flex items-center gap-3">
            <p className="flex-1 font-mono text-gray-300 text-sm">{user.upiId || 'Not set — others pay you via UPI'}</p>
            <button className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
              <Edit2 size={14} className="text-gray-400" />
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">My Orders</p>
          <div className="flex flex-col gap-3">
            {myOrders.length === 0 ? (
              <div className="flex flex-col items-center py-6 gap-2">
                <Package size={28} className="text-gray-700" />
                <p className="text-gray-600 text-sm">No deliveries or orders yet.</p>
              </div>
            ) : (
              myOrders.map(order => (
                <div key={order.id} className="bg-black/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white truncate">{order.itemDescription}</p>
                    <p className="text-xs text-gray-500 font-mono tracking-widest mt-1 uppercase">St: {order.status}</p>
                  </div>
                  {order.status === 'CREATED' && order.ordererId === user.id ? (
                    <button onClick={() => cancelOrder(order.id)} className="ml-3 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-bold transition-all hover:bg-red-500/30">
                       Cancel
                    </button>
                  ) : (
                    <div className="text-purple-400 font-black ml-3">₹{order.suggestedPrice}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full py-4 flex items-center justify-center gap-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 font-bold rounded-2xl transition-all"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
