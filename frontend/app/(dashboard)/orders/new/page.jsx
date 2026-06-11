'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, MapPin, Clock, ArrowLeft, Zap, Target, Navigation } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useGeolocation } from '@/hooks/useGeolocation';

const LocationPickerMap = dynamic(() => import('@/components/map/LocationPickerMap'), { ssr: false });

export default function NewOrderPage() {
  const router = useRouter();
  const { location: userLoc } = useGeolocation();
  const [form, setForm] = useState({
    itemDescription: '',
    pickupLocation: '',
    dropLocation: '',
    pickupCoords: null,
    dropCoords: null,
    urgency: 50,
    timeoutMinutes: 30,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pickingMapFor, setPickingMapFor] = useState(null); // 'pickup' | 'drop'
  const [tempCoords, setTempCoords] = useState(null);

  const openMapPicker = (field) => {
    setTempCoords(field === 'pickup' && form.pickupCoords ? form.pickupCoords : (field === 'drop' && form.dropCoords ? form.dropCoords : userLoc || [28.7041, 77.1025]));
    setPickingMapFor(field);
  };

  const confirmMapPicker = () => {
    if (pickingMapFor === 'pickup') {
      setForm(f => ({ ...f, pickupCoords: tempCoords, pickupLocation: `Lat: ${tempCoords[0].toFixed(4)}, Lng: ${tempCoords[1].toFixed(4)}` }));
    } else {
      setForm(f => ({ ...f, dropCoords: tempCoords, dropLocation: `Lat: ${tempCoords[0].toFixed(4)}, Lng: ${tempCoords[1].toFixed(4)}` }));
    }
    setPickingMapFor(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:4000/api/orders/new', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          distance_m: 500,
          fragility: 0,
          is_raining: 0,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to post');
      }

      router.push('/map');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (pickingMapFor) {
    return (
      <div className="h-screen w-full bg-gray-950 flex flex-col relative z-[9999]">
        <div className="p-5 border-b border-white/5 bg-gray-900/60 backdrop-blur-md flex items-center justify-between">
           <button onClick={() => setPickingMapFor(null)} className="p-2 bg-white/5 rounded-xl text-white">
             <ArrowLeft size={18} />
           </button>
           <h2 className="text-white font-bold tracking-widest uppercase text-sm">
             Select {pickingMapFor === 'pickup' ? 'Pickup' : 'Drop'} Area
           </h2>
           <div className="w-9" />
        </div>
        <div className="flex-1 w-full relative">
           <LocationPickerMap initialLocation={tempCoords} onLocationChange={setTempCoords} />
        </div>
        <div className="p-6 bg-gray-950 border-t border-white/5 space-y-4">
           {tempCoords && (
             <div className="bg-gray-900 border border-white/5 rounded-xl p-3 text-center">
               <p className="text-[10px] text-gray-500 font-mono uppercase">Selected Coordinates</p>
               <p className="font-mono text-purple-400 font-bold">{tempCoords[0].toFixed(5)}, {tempCoords[1].toFixed(5)}</p>
             </div>
           )}
           <button 
              onClick={confirmMapPicker}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black py-4 rounded-xl shadow-lg shadow-purple-900/30 tracking-widest uppercase text-sm active:scale-95 transition-all"
           >
              Confirm Location
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col pb-32">
      {/* Header */}
      <div className="p-6 pt-10 flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-black tracking-tight">New SideQuest</h1>
          <p className="text-gray-500 text-sm mt-0.5">Post a request to the live map</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 px-6 space-y-5">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm">
            {error}
          </div>
        )}

        {/* Item */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5 space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
            <Package size={14} /> What do you need?
          </label>
          <input
            type="text"
            placeholder='e.g. "Lays chips", "Phone charger", "Lab copy"'
            className="w-full bg-transparent text-white placeholder-gray-600 text-lg font-semibold focus:outline-none"
            value={form.itemDescription}
            onChange={(e) => setForm({ ...form, itemDescription: e.target.value })}
            required
          />
        </div>

        {/* Locations */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5 space-y-4">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
            <MapPin size={14} /> Locations
          </label>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[11px] text-gray-500">Pickup Location (optional)</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openMapPicker('pickup')} className="text-[10px] bg-purple-500/20 text-purple-400 px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-purple-500/30 transition-colors"><MapPin size={12}/> Open Map</button>
                </div>
              </div>
              <input
                type="text"
                readOnly
                onClick={() => openMapPicker('pickup')}
                placeholder="Tap 'Open Map' to set pin"
                className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all text-sm cursor-pointer"
                value={form.pickupLocation}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[11px] text-gray-500">Drop Location *</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openMapPicker('drop')} className="text-[10px] bg-purple-500/20 text-purple-400 px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-purple-500/30 transition-colors"><MapPin size={12}/> Open Map</button>
                </div>
              </div>
              <input
                type="text"
                readOnly
                onClick={() => openMapPicker('drop')}
                placeholder="Tap 'Open Map' to set pin"
                className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all text-sm cursor-pointer"
                value={form.dropLocation}
                required
              />
            </div>
          </div>
        </div>

        {/* Urgency Slider */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
              <Zap size={14} /> Urgency Level
            </label>
            <span className={`text-sm font-black text-purple-400`}>
              {form.urgency}%
            </span>
          </div>
          <input
             type="range"
             min="1"
             max="100"
             value={form.urgency}
             onChange={(e) => setForm({ ...form, urgency: Number(e.target.value) })}
             className="w-full accent-purple-500"
          />
          <div className="flex justify-between text-[10px] text-gray-600 font-mono uppercase tracking-widest">
            <span>Chill</span><span>ASAP</span>
          </div>
        </div>

        {/* Time Limit */}
        <div className="bg-gray-900/60 border border-white/5 rounded-2xl p-5 space-y-3">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
            <Clock size={14} /> Time Limit (minutes)
          </label>
          <input
            type="number"
            min="5"
            max="1440"
            className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all font-mono text-center text-xl font-bold"
            value={form.timeoutMinutes}
            onChange={(e) => setForm({ ...form, timeoutMinutes: Number(e.target.value) })}
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black rounded-2xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-900/30 tracking-widest uppercase text-sm"
        >
          {loading ? 'Posting to Map...' : '🎯 Drop SideQuest on Map'}
        </button>
      </form>
    </div>
  );
}
