'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/lib/api';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const data = await loginUser(phone);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/map');
    } catch (err) {
      setError(JSON.parse(err.message).error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white relative">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-gray-950 to-gray-950"></div>
      
      <div className="z-10 p-8 w-full max-w-sm rounded-3xl bg-gray-900/60 backdrop-blur-2xl border border-white/5 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">SideQuest</h1>
          <p className="text-gray-400 text-sm">Enter your phone number to login.</p>
        </div>
        
        {error && <div className="p-3 mb-6 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-center">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Phone Number</label>
            <input 
              type="text" 
              className="w-full bg-black/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-mono"
              placeholder="+91 9999999999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="w-full mt-4 bg-white hover:bg-gray-200 text-black font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.1)]">
            Enter the Marketplace
          </button>
        </form>
        
        <p className="mt-8 text-center text-sm text-gray-500">
          New here? <a href="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">Create a Gamertag</a>
        </p>
      </div>
    </div>
  );
}
