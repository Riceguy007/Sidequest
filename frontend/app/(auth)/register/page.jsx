'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/lib/api';

export default function Register() {
  const [form, setForm] = useState({ username: '', phone: '', realName: '' });
  const [error, setError] = useState('');
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const data = await registerUser(form.username, form.phone, form.realName);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/map');
    } catch (err) {
      setError(JSON.parse(err.message).error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white relative">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-purple-900/30 via-gray-950 to-gray-950"></div>
      
      <div className="z-10 p-8 w-full max-w-sm rounded-3xl bg-gray-900/60 backdrop-blur-2xl border border-white/5 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-white">Create Gamertag</h1>
          <p className="text-gray-400 text-sm">Your campus identity starts here.</p>
        </div>
        
        {error && <div className="p-3 mb-6 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-center">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Gamertag (Username)</label>
            <input 
              type="text" 
              className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-mono"
              placeholder="e.g. shadow_ninja"
              value={form.username}
              onChange={(e) => setForm({...form, username: e.target.value})}
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Real Name (Hidden)</label>
            <input 
              type="text" 
              className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              placeholder="John Doe"
              value={form.realName}
              onChange={(e) => setForm({...form, realName: e.target.value})}
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Phone Number</label>
            <input 
              type="text" 
              className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-mono"
              placeholder="+91 9999999999"
              value={form.phone}
              onChange={(e) => setForm({...form, phone: e.target.value})}
              required 
            />
          </div>
          <button type="submit" className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-900/30">
            Join Platform
          </button>
        </form>
        
        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account? <a href="/login" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">Login</a>
        </p>
      </div>
    </div>
  );
}
