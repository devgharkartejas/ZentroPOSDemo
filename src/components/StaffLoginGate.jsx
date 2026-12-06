import React, { useState } from 'react';
import { Lock, ArrowLeft, CheckCircle2, Eye, EyeOff, User } from 'lucide-react';
import { navigate } from '../utils/router';

export default function StaffLoginGate({
  roleName,
  expectedUsername = 'staff',
  expectedPassword = 'password',
  children,
}) {
  const sessionKey = `gc_auth_v2_${roleName}`;
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(sessionKey) === '1');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  if (authed) {
    return (
      <>
        {children({
          onLogout: () => {
            sessionStorage.removeItem(sessionKey);
            setAuthed(false);
            setUsername('');
            setPassword('');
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
    if (
      username.trim().toLowerCase() === expectedUsername.toLowerCase() &&
      password === expectedPassword
    ) {
      loginSuccess();
    } else {
      setError(
        `Invalid credentials. Demo ${roleName} login: "${expectedUsername}" / "${expectedPassword}".`
      );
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
            Every staff user logs in with their own Username &amp; Password so roles stay protected.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#566459] mb-1">
                Username <span className="font-normal text-[#66726b]">(Demo: <strong>{expectedUsername}</strong>)</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#66726b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={`Enter ${expectedUsername}`}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#566459] mb-1">
                Password <span className="font-normal text-[#66726b]">(Demo: <strong>{expectedPassword}</strong>)</span>
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66726b] hover:text-[#183e31] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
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
            1-Click Demo Auto-Login ({expectedUsername})
          </button>
        </form>
      </div>
    </div>
  );
}
