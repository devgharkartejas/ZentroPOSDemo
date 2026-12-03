import React, { useState } from 'react';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { navigate } from '../utils/router';

export default function StaffLoginGate({ roleName, expectedPin, children }) {
  const sessionKey = `gc_auth_${roleName}`;
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(sessionKey) === '1');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (authed) {
    return (
      <>
        {children({
          onLogout: () => {
            sessionStorage.removeItem(sessionKey);
            setAuthed(false);
            setPin('');
          },
        })}
      </>
    );
  }

  const loginSuccess = () => {
    sessionStorage.setItem(sessionKey, '1');
    setAuthed(true);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin === expectedPin) {
      loginSuccess();
    } else {
      setError(`Wrong PIN. Demo PIN for ${roleName} is ${expectedPin}.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f4] flex items-center justify-center p-4">
      <div className="gc-card max-w-sm w-full overflow-hidden shadow-lg">
        <div className="px-5 py-4 bg-[#124b39] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Lock className="w-4 h-4 text-[#ffc188]" />
            <span>{roleName} Login</span>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-xs text-[#dce8dd] hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Portal
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <p className="text-xs text-[#66726b]">
            In the real product, each staff role has its own login so staff cannot access other screens.
          </p>

          <div>
            <label className="block text-xs font-bold text-[#566459] mb-1">
              Enter {roleName} PIN (Demo PIN: <strong>{expectedPin}</strong>)
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={`Enter ${expectedPin}`}
              className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-bold tracking-widest"
            />
            {error && <p className="text-xs text-red-600 font-semibold mt-1">{error}</p>}
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl gc-btn-green font-bold cursor-pointer">
            Login as {roleName}
          </button>

          <button
            type="button"
            onClick={loginSuccess}
            className="w-full py-2.5 rounded-xl bg-[#fff6ec] border border-[#eebd96] text-[#a44513] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            1-Click Demo Auto-Login ({expectedPin})
          </button>
        </form>
      </div>
    </div>
  );
}
