import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Lock,
  User,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

const SESSION_KEY = 'dineone_demo_session_v2';

const DEMO_ACCOUNTS = [
  { username: 'demo', password: 'dineone123', clientName: 'DineOne Demo Restaurant', plan: 'Full POS Demo', isAdmin: false },
  { username: 'dineone', password: 'DineOne@9999', clientName: 'DineOne Owner', plan: 'Owner Access', isAdmin: true },
];

export function ClientLoginGate({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState('demo');
  const [password, setPassword] = useState('dineone123');
  const [restaurantLabel, setRestaurantLabel] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setSession(null);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanUser = username.trim().toLowerCase();
    const match = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === cleanUser && a.password === password
    );

    if (!match) {
      setError('Invalid Username or Password. Use the demo credentials shown below.');
      return;
    }

    const activeSession = {
      username: match.username,
      clientName: restaurantLabel.trim() || match.clientName,
      plan: match.plan,
      isAdmin: match.isAdmin,
      expires: null,
    };

    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeSession));
    } catch {
      // Ignore
    }
    setSession(activeSession);
  };

  if (session) {
    return children({
      trialInfo: session,
      onClientLogout: handleLogout,
    });
  }

  return (
    <div className="min-h-screen bg-[#f7f8f4] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto my-auto gc-card p-6 sm:p-8 shadow-xl border-2 border-[#d9e3d7] space-y-5 gc-animate-in">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#124b39] text-[#ffdfb3] grid place-items-center shadow-sm shrink-0">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#183e31] tracking-tight leading-none">
              Dine<span className="text-[#dd651f]">One</span> POS
            </h1>
            <p className="text-xs text-[#66726b] mt-1 font-medium">Interactive Restaurant POS Demo</p>
          </div>
        </div>

        {/* Visible Demo Login Info */}
        <div className="p-3.5 rounded-xl bg-[#edf4eb] border border-[#d9e3d7] text-xs text-[#175540] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#175540]" /> Demo Login Credentials
            </span>
            <button
              type="button"
              onClick={() => {
                setUsername('demo');
                setPassword('dineone123');
                setError('');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#175540] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" /> Fill Demo
            </button>
          </div>
          <p className="font-mono text-[11px] text-[#183e31]">
            Username: <strong>demo</strong> &nbsp;|&nbsp; Password: <strong>dineone123</strong>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2 gc-pop-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#183e31] mb-1">Restaurant Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Spice Garden Kitchen"
              value={restaurantLabel}
              onChange={(e) => setRestaurantLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce2da] bg-white text-sm focus:outline-none focus:border-[#175540]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#183e31] mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#66726b] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce2da] bg-white text-sm focus:outline-none focus:border-[#175540]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#183e31] mb-1">Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#66726b] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#dce2da] bg-white text-sm focus:outline-none focus:border-[#175540]"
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

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl gc-btn-green text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            Enter POS Demo
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <p className="text-center text-[11px] text-[#66726b] mt-6">
        © {new Date().getFullYear()} DineOne POS · Cloud Restaurant Management
      </p>
    </div>
  );
}
