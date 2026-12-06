import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Clock,
  Copy,
  Check,
  KeyRound,
  Sliders,
  RotateCcw,
  Lock,
  Printer,
  Download,
  Sparkles,
  Send,
} from 'lucide-react';

function generatePassword(prefix = 'zentro') {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let rand = '';
  for (let i = 0; i < 6; i += 1) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'trial'}-${rand}`;
}

export default function TrialControlView({
  trialInfo,
  demoControls,
  onUpdateControls,
  onResetDemo,
  billConfig,
  onUpdateBillConfig,
}) {
  const [clientName, setClientName] = useState(trialInfo?.clientName || billConfig?.restaurantName || 'Spice Garden');
  const [trialDays, setTrialDays] = useState(7);
  const [clientKey, setClientKey] = useState(() => generatePassword('zentro'));
  const [paused, setPaused] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const trialEndIso = useMemo(() => {
    const d = new Date(Date.now() + Number(trialDays || 7) * 24 * 60 * 60 * 1000);
    return d.toISOString();
  }, [trialDays]);

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const whatsappInvite = `Hello ${clientName} Team,\n\nYour private Zentro POS ${trialDays}-Day Trial is now active!\n\nDemo URL: ${window.location.origin}\nUsername: demo\nPassword: zentro123\nValid Until: ${new Date(trialEndIso).toLocaleString('en-IN')}\n\nStaff Logins inside demo:\n• Manager Counter: manager / pass123\n• Kitchen KDS: kitchen / chef123\n• Captain / Waiter: captain / serve123\n• Owner Admin: owner / admin123\n\nReply here if you need any help!`;

  const remainingMs = trialInfo?.expires ? trialInfo.expires - Date.now() : null;
  const remainingText =
    remainingMs && remainingMs > 0
      ? `${Math.floor(remainingMs / 86400000)}d ${Math.floor((remainingMs % 86400000) / 3600000)}h ${Math.floor(
          (remainingMs % 3600000) / 60000
        )}m remaining`
      : trialInfo?.isLocalPreview
        ? 'Local Dev Preview (Cloudflare Env inactive on localhost)'
        : 'Active';

  return (
    <div className="space-y-6 gc-animate-in">
      {/* Top Status Banner */}
      <div className="gc-card p-5 bg-[#124b39] text-white flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#32634e] text-[#bdde7f] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> Owner Trial Control Center
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">Manage Client Trial &amp; Demo Controls</h2>
          <p className="text-xs text-[#dce8dd]">
            Active Environment: <strong>{trialInfo?.clientName || 'Trial Restaurant'}</strong> ·{' '}
            <span className="text-[#ffc188] font-semibold">{remainingText}</span>
          </p>
        </div>

        <button
          onClick={onResetDemo}
          className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Sample Data
        </button>
      </div>

      {/* Live Demo Feature Controls */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 gc-card p-5 space-y-4">
          <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#dd651f]" />
            Active Session Feature Controls
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da] cursor-pointer">
              <span className="font-bold text-[#183e31] inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#175540]" /> Show Trial Countdown Banner
              </span>
              <input
                type="checkbox"
                checked={demoControls.showTrialBanner}
                onChange={(e) => onUpdateControls({ showTrialBanner: e.target.checked })}
                className="accent-[#175540] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da] cursor-pointer">
              <span className="font-bold text-[#183e31] inline-flex items-center gap-2">
                <Printer className="w-4 h-4 text-[#175540]" /> Allow Receipt Printing
              </span>
              <input
                type="checkbox"
                checked={demoControls.allowPrint}
                onChange={(e) => onUpdateControls({ allowPrint: e.target.checked })}
                className="accent-[#175540] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da] cursor-pointer">
              <span className="font-bold text-[#183e31] inline-flex items-center gap-2">
                <Download className="w-4 h-4 text-[#175540]" /> Allow CSV / Report Export
              </span>
              <input
                type="checkbox"
                checked={demoControls.allowExport}
                onChange={(e) => onUpdateControls({ allowExport: e.target.checked })}
                className="accent-[#175540] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#fff6ec] border border-[#f5d5be] cursor-pointer">
              <span className="font-bold text-[#a44513] inline-flex items-center gap-2">
                <Lock className="w-4 h-4" /> Read-Only Demo Mode
              </span>
              <input
                type="checkbox"
                checked={demoControls.readOnlyMode}
                onChange={(e) => onUpdateControls({ readOnlyMode: e.target.checked })}
                className="accent-[#dd651f] w-4 h-4"
              />
            </label>

            <div className="p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da] space-y-2">
              <label className="block font-bold text-[#183e31]">Outlet Profile Preset</label>
              <div className="grid grid-cols-3 gap-2">
                {['Fine Dining', 'Cafe & Bakery', 'QSR Counter'].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      onUpdateControls({ outletPreset: preset });
                      if (preset === 'Cafe & Bakery') {
                        onUpdateBillConfig({ tagline: 'Artisan Coffee & Fresh Bakes' });
                      } else if (preset === 'QSR Counter') {
                        onUpdateBillConfig({ tagline: 'Express Kitchen & Takeaway' });
                      } else {
                        onUpdateBillConfig({ tagline: 'Multi-Cuisine Restaurant & Cafe' });
                      }
                    }}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      demoControls.outletPreset === preset
                        ? 'bg-[#175540] text-white border-transparent'
                        : 'bg-white text-[#526057] border-[#dce2da]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Cloudflare Pages Trial Provisioning Generator */}
        <div className="lg:col-span-7 gc-card p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#175540]" />
              Provision New Client Trial (Cloudflare Pages Env)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#edf4eb] text-[#175540] text-[11px] font-bold">
              Zero-Conflict Generator
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-[#526057] mb-1">Client Restaurant Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-[#526057] mb-1">Trial Period (Days)</label>
              <select
                value={trialDays}
                onChange={(e) => setTrialDays(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold"
              >
                <option value={3}>3 Days (Quick Eval)</option>
                <option value={7}>7 Days (Standard Trial)</option>
                <option value={14}>14 Days (Extended)</option>
                <option value={30}>30 Days (Pilot)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#526057] mb-1">Access Password (CLIENT_KEY)</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={clientKey}
                  onChange={(e) => setClientKey(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-mono text-[11px]"
                />
                <button
                  onClick={() => setClientKey(generatePassword(clientName))}
                  className="px-2.5 rounded-xl bg-[#edf4eb] text-[#175540] font-bold cursor-pointer hover:brightness-95"
                  title="Generate new password"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#a44513] cursor-pointer">
            <input
              type="checkbox"
              checked={paused}
              onChange={(e) => setPaused(e.target.checked)}
              className="accent-[#dd651f] w-4 h-4"
            />
            Generate with TRIAL_PAUSED=true (Instantly locks client out)
          </label>

          {/* Env Variables Output */}
          <div className="rounded-xl bg-[#183e31] text-[#dce8dd] p-4 font-mono text-[11px] space-y-1.5 relative">
            <div className="flex items-center justify-between pb-1 border-b border-white/10">
              <span className="text-[#ffc188] font-bold">Cloudflare Pages → Settings → Environment Variables</span>
              <button
                onClick={() =>
                  copyText(
                    'env',
                    `CLIENT_NAME=${clientName}\nCLIENT_KEY=${clientKey}\nTRIAL_END=${trialEndIso}\nTRIAL_PAUSED=${paused ? 'true' : 'false'}`
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-sans font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'env' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'env' ? 'Copied' : 'Copy Env Vars'}
              </button>
            </div>
            <p>CLIENT_NAME = {clientName}</p>
            <p>CLIENT_KEY = {clientKey}</p>
            <p>TRIAL_END = {trialEndIso}</p>
            <p>TRIAL_PAUSED = {paused ? 'true' : 'false'}</p>
          </div>

          {/* WhatsApp Invite Output */}
          <div className="rounded-xl bg-[#f7f8f4] border border-[#dce2da] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#183e31] flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-[#175540]" /> Ready-to-Send WhatsApp Credentials
              </span>
              <button
                onClick={() => copyText('wa', whatsappInvite)}
                className="px-3 py-1 rounded-lg gc-btn-green text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'wa' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'wa' ? 'Copied!' : 'Copy Message'}
              </button>
            </div>
            <pre className="text-[11px] text-[#526057] whitespace-pre-wrap font-sans leading-relaxed">
              {whatsappInvite}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
