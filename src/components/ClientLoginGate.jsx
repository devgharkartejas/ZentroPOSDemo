import React, { useEffect, useState } from 'react';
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
  Phone,
} from 'lucide-react';

const SESSION_KEY = 'dineone_trial_session_v1';

export function ClientLoginGate({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = (reason = '') => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setSession(null);
    if (reason) setError(reason);
  };

  // Periodically verify active session against /api/status
  useEffect(() => {
    if (!session?.token || session?.isLocalPreview) return undefined;

    let cancelled = false;
    const verify = async () => {
      try {
        const res = await fetch('/api/status', {
          headers: { Authorization: `Bearer ${session.token}` },
          cache: 'no-store',
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = await res.json();
        if (!res.ok || !data.ok || !Number.isFinite(data.expires) || Date.now() >= data.expires) {
          if (!cancelled) {
            handleLogout(data.error || 'Your trial session has ended or been paused.');
          }
        }
      } catch {
        // Ignore transient offline hiccups
      }
    };

    verify();
    const timer = setInterval(verify, 30000);
    window.addEventListener('focus', verify);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('focus', verify);
    };
  }, [session?.token, session?.isLocalPreview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      // Local Vite dev fallback when Cloudflare Pages Functions are not running
      if (isLocal && !contentType.includes('application/json')) {
        const localSession = {
          token: 'local-dev',
          username: username.trim() || 'local-client',
          clientName: 'Local Trial Preview',
          plan: '7-Day Local Preview',
          expires: Date.now() + 7 * 86400000,
          isAdmin: username.trim().toLowerCase() === 'dineone',
          isLocalPreview: true,
        };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(localSession));
        setSession(localSession);
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Invalid credentials. Please check your Client ID and Password.');
        return;
      }

      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
      setSession(data);
    } catch {
      setError('Unable to reach authentication server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (session) {
    return children({
      trialInfo: session,
      onClientLogout: () => handleLogout(''),
    });
  }

  return (
    <div className="min-h-screen bg-[#f7f8f4] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto my-auto gc-card p-6 sm:p-8 shadow-xl border-2 border-[#d9e3d7] space-y-6 gc-animate-in">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#124b39] text-[#ffdfb3] grid place-items-center shadow-sm shrink-0">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#183e31] tracking-tight leading-none">
              Dine<span className="text-[#dd651f]">One</span> POS
            </h1>
            <p className="text-xs text-[#66726b] mt-1 font-medium">Private Client Trial Portal</p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#edf4eb] border border-[#d9e3d7] flex items-start gap-2.5 text-xs text-[#175540]">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#175540]" />
          <p className="leading-relaxed">
            Sign in with the <strong>Client ID</strong> and <strong>Trial Password</strong> shared by the DineOne
            team to access your restaurant&apos;s live POS demo.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2 gc-pop-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#183e31] mb-1.5">Client ID / Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#66726b] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="text"
                autoComplete="username"
                placeholder="e.g. client or spicegarden"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-[#dce2da] bg-white text-sm focus:outline-none focus:border-[#175540]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#183e31] mb-1.5">Trial Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#66726b] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your private trial key"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#dce2da] bg-white text-sm focus:outline-none focus:border-[#175540]"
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
            disabled={loading}
            className="w-full py-3.5 rounded-xl gc-btn-green text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Verifying Trial Access...' : 'Sign In to POS Demo'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-3 border-t border-[#edf4eb] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#66726b]">
          <span>Need a trial key?</span>
          <a
            href="https://wa.me/918010174426"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#175540] hover:underline"
          >
            <Phone className="w-3 h-3" /> WhatsApp +91 8010174426
          </a>
        </div>
      </div>

      <p className="text-center text-[11px] text-[#66726b] mt-6">
        © {new Date().getFullYear()} DineOne POS · Private Controlled Trial Environment
      </p>
    </div>
  );
}
