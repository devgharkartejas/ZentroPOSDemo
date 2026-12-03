import React from 'react';
import {
  Store,
  ChefHat,
  Utensils,
  ShieldCheck,
  ExternalLink,
  RotateCcw,
  UtensilsCrossed,
  Sparkles,
  Clock,
  Sliders,
  Zap,
} from 'lucide-react';
import { navigate } from '../utils/router';

export default function PortalView({
  bills,
  trialInfo,
  demoControls,
  onResetDemo,
  onSimulateScenario,
}) {
  const placedCount = bills.filter((b) => b.status === 'Placed').length;
  const kitchenCount = bills.filter((b) => ['Accepted', 'Preparing'].includes(b.status)).length;
  const readyCount = bills.filter((b) => b.status === 'Ready').length;

  const remainingMs = trialInfo?.expires ? trialInfo.expires - Date.now() : null;
  const remainingDays = remainingMs && remainingMs > 0 ? Math.ceil(remainingMs / 86400000) : 7;

  const roles = [
    {
      id: 'manager',
      title: '1. Manager Counter POS',
      route: '/manager',
      who: 'Cashier / Manager (PIN: 1234)',
      badge: placedCount > 0 ? `${placedCount} Pending Order` : 'Counter Ready',
      desc: 'Accept captain orders, punch quick takeaway bills, split/merge tables, settle Cash & UPI, and print GST receipts.',
      icon: Store,
      color: 'bg-[#fff6ec] text-[#a44513]',
    },
    {
      id: 'waiter',
      title: '2. Captain / Waiter App',
      route: '/waiter',
      who: 'Captain / Floor Staff (PIN: 2222)',
      badge: readyCount > 0 ? `${readyCount} Ready to Serve` : 'Floor View',
      desc: 'Take table-wise orders on mobile/tablet, send KOTs directly to kitchen, serve ready dishes, and auto-deduct stock.',
      icon: Utensils,
      color: 'bg-[#edf4eb] text-[#175540]',
    },
    {
      id: 'kitchen',
      title: '3. Kitchen Display (KDS / KOT)',
      route: '/kitchen',
      who: 'Chef / Kitchen Staff (PIN: 1111)',
      badge: kitchenCount > 0 ? `${kitchenCount} Cooking` : 'KOT Screen',
      desc: 'Receives live audio alerts, separates new add-on items, sets prep timers (10m/15m/25m), and toggles Sold Out dishes.',
      icon: ChefHat,
      color: 'bg-[#fff6ec] text-[#a44513]',
    },
    {
      id: 'admin',
      title: '4. Owner Analytics & Setup',
      route: '/admin',
      who: 'Restaurant Owner (PIN: 9999)',
      badge: '35+ Reports & Menu',
      desc: 'View live revenue analytics, Day Closing Z-Reports, inventory restock alerts, audit logs, and edit menu or bill headers.',
      icon: ShieldCheck,
      color: 'bg-[#edf4eb] text-[#175540]',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f4]">
      {/* Header */}
      <header className="bg-[#124b39] text-white px-4 sm:px-8 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#ffdfb3] text-[#184f38] grid place-items-center">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight leading-none">
                Dine<span className="text-[#ffc188]">One</span>
              </div>
              <div className="text-xs text-[#dce8dd] mt-1">
                Private Trial POS Environment · {trialInfo?.clientName || 'Trial Restaurant'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {demoControls?.showTrialBanner !== false && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#183e31] border border-[#32634e] text-[#ffc188] text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {trialInfo?.isLocalPreview ? 'Local Preview' : `${remainingDays}d Trial Active`}
              </span>
            )}
            <button
              onClick={() => navigate('/trial-control')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition"
            >
              <Sliders className="w-3.5 h-3.5" />
              Trial Controls
            </button>
            <button
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#32634e] text-[#f1f8db] text-xs font-bold hover:brightness-110 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8 gc-animate-in">
        {/* RoyalPOS-style Live Architecture Intro */}
        <div className="gc-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#edf4eb] text-[#175540] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#dd651f]" />
              {demoControls?.outletPreset || 'Fine Dining'} Mode · Live Multi-Role Sync
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#183e31]">
              Launch Any POS Terminal Screen
            </h1>
            <p className="text-sm text-[#526057]">
              Open Captain, Manager Counter, Kitchen KDS, and Owner Admin in separate browser tabs to test real-time
              order flow across your team.
            </p>
          </div>
        </div>

        {/* 4 Role Cards */}
        <div className="grid sm:grid-cols-2 gap-5">
          {roles.map((r, idx) => {
            const Icon = r.icon;
            return (
              <div
                key={r.id}
                className={`gc-card gc-card-hover p-6 flex flex-col justify-between space-y-4 gc-animate-in`}
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className={`w-12 h-12 rounded-2xl grid place-items-center ${r.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#f7f8f4] border border-[#dce2da] text-[#183e31]">
                      {r.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#183e31]">{r.title}</h2>
                    <p className="text-xs font-bold text-[#dd651f] mt-0.5">{r.who}</p>
                    <p className="text-xs sm:text-sm text-[#526057] mt-2 leading-relaxed">{r.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#edf4eb]">
                  <button
                    onClick={() => navigate(r.route)}
                    className="flex-1 py-2.5 rounded-xl gc-btn-green text-xs font-bold cursor-pointer"
                  >
                    Open Terminal
                  </button>
                  <a
                    href={r.route}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2.5 rounded-xl bg-[#f7f8f4] border border-[#dce2da] text-xs font-bold text-[#183e31] hover:border-[#175540] inline-flex items-center gap-1"
                    title="Open in new tab"
                  >
                    New Tab <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Scenario Simulator */}
        <div className="gc-card p-5 space-y-3 bg-[#edf4eb] border-[#d9e3d7]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#183e31]">
            <Zap className="w-4 h-4 text-[#dd651f]" />
            Quick Trial Scenarios (Test Instant Sync)
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              { id: 'captain', label: '🍽️ Simulate Captain Table Order → Open Manager' },
              { id: 'takeaway', label: '🛍️ Simulate Walk-In Takeaway Order → Open Kitchen' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => onSimulateScenario(s.id)}
                className="px-4 py-2 rounded-xl bg-white border border-[#dce2da] text-xs font-bold text-[#183e31] hover:border-[#175540] cursor-pointer transition"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
