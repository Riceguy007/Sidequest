'use client';
import { useEffect, useState } from 'react';
import { Trophy, Zap, Star } from 'lucide-react';

const TIER_CONFIG = [
  { min: 1000, label: 'Semester Pass', color: 'from-yellow-400 to-orange-500', glow: 'shadow-orange-500/30' },
  { min: 500,  label: 'Gift Card',     color: 'from-purple-400 to-pink-500',   glow: 'shadow-purple-500/30' },
  { min: 100,  label: 'Cashback',      color: 'from-blue-400 to-cyan-500',     glow: 'shadow-blue-500/30'   },
  { min: 0,    label: 'Rookie',        color: 'from-gray-500 to-gray-400',     glow: 'shadow-gray-700/30'   },
];

function getTier(points) {
  return TIER_CONFIG.find((t) => points >= t.min) || TIER_CONFIG[3];
}

const MEDAL = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([]);
  const [myUser, setMyUser] = useState(null);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setMyUser(JSON.parse(u));

    fetch('http://localhost:4000/api/leaderboard', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setLeaders(d); })
      .catch(() => {
        // Fallback mock data while backend wires up
        setLeaders([
          { id: '1', username: 'shadow_ninja', points: 1340 },
          { id: '2', username: 'quickfeet99', points: 980  },
          { id: '3', username: 'campus_dash', points: 720  },
          { id: '4', username: 'speedy_g',    points: 430  },
          { id: '5', username: 'rookie_run',  points: 85   },
        ]);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-32">
      {/* Header */}
      <div className="px-6 pt-14 pb-6">
        <div className="flex items-center gap-3 mb-1">
          <Trophy size={28} className="text-yellow-400" />
          <h1 className="text-3xl font-black tracking-tight">Leaderboard</h1>
        </div>
        <p className="text-gray-500 text-sm">Top SideQuesters on campus this semester</p>
      </div>

      {/* Reward Tiers */}
      <div className="px-6 mb-8">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mb-3">Reward Tiers</p>
        <div className="grid grid-cols-3 gap-3">
          {TIER_CONFIG.slice(0, 3).map((tier) => (
            <div key={tier.label} className={`bg-gray-900/60 border border-white/5 rounded-2xl p-3 text-center shadow-lg ${tier.glow}`}>
              <div className={`text-xs font-black bg-gradient-to-r ${tier.color} bg-clip-text text-transparent`}>{tier.label}</div>
              <div className="text-[10px] text-gray-600 mt-0.5">{tier.min}+ pts</div>
            </div>
          ))}
        </div>
      </div>

      {/* Rankings */}
      <div className="px-6 space-y-3">
        {leaders.map((user, i) => {
          const tier = getTier(user.points);
          const isMe = myUser?.id === user.id;
          return (
            <div
              key={user.id}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                isMe
                  ? 'bg-purple-500/10 border-purple-500/30 shadow-lg shadow-purple-900/20'
                  : 'bg-gray-900/40 border-white/5 hover:border-white/10'
              }`}
            >
              {/* Rank */}
              <div className="w-9 text-center">
                {i < 3 ? (
                  <span className="text-2xl">{MEDAL[i]}</span>
                ) : (
                  <span className="text-gray-500 font-black text-lg">#{i + 1}</span>
                )}
              </div>

              {/* Avatar placeholder */}
              <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center text-black font-black text-lg flex-shrink-0 shadow-lg`}>
                {user.username[0].toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-white truncate">{user.username}</p>
                  {isMe && <span className="text-[9px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">You</span>}
                </div>
                <p className={`text-[10px] font-bold bg-gradient-to-r ${tier.color} bg-clip-text text-transparent uppercase tracking-widest`}>{tier.label}</p>
              </div>

              {/* Points */}
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <Zap size={13} className="text-yellow-400" />
                  <span className="font-black text-white">{user.points.toLocaleString()}</span>
                </div>
                <span className="text-[10px] text-gray-600">pts</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
