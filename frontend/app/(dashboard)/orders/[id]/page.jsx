'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle, ArrowLeft, KeyRound, AlertTriangle } from 'lucide-react';

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [otp, setOtp]         = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 3) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpInput = otp.join('');
    if (otpInput.length !== 4) { setError('Enter all 4 digits'); return; }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`http://localhost:4000/api/orders/${id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ otpInput }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to confirm');

      setSuccess(true);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6 text-white">
        <div className="text-center max-w-xs w-full">
          <div className="w-24 h-24 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(34,197,94,0.3)]">
            <CheckCircle size={48} className="text-green-400" />
          </div>
          <h2 className="text-3xl font-black mb-2">SideQuest Complete!</h2>
          <p className="text-gray-400 mb-8">Points have been awarded. The campus thanks you.</p>
          <button
            onClick={() => router.push('/map')}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black rounded-2xl tracking-widest uppercase text-sm"
          >
            Back to Map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white px-6 pb-32">
      <div className="pt-10 flex items-center gap-4 mb-10">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-black">Confirm Delivery</h1>
          <p className="text-gray-500 text-sm mt-0.5">Enter the OTP shown by the orderer</p>
        </div>
      </div>

      {/* OTP Icon */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-20 h-20 rounded-3xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.2)] mb-4">
          <KeyRound size={36} className="text-purple-400" />
        </div>
        <p className="text-gray-400 text-center text-sm max-w-xs">
          Ask the orderer to open the app and show their 4-digit OTP. Enter it below to confirm drop-off.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm mb-6">
            <AlertTriangle size={16} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* 4-digit OTP boxes */}
        <div className="flex gap-4 justify-center mb-10">
          {otp.map((digit, idx) => (
            <input
              key={idx}
              id={`otp-${idx}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="w-16 h-20 text-center text-3xl font-black bg-gray-900/80 border-2 border-gray-800 focus:border-purple-500 rounded-2xl text-white focus:outline-none transition-all shadow-inner caret-transparent"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || otp.join('').length !== 4}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-2xl tracking-widest uppercase text-sm transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-900/30"
        >
          {loading ? 'Verifying...' : 'Confirm OTP & Complete'}
        </button>
      </form>
    </div>
  );
}
