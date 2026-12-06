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
  LogOut,
  UserCheck,
  Monitor,
  Tablet,
  QrCode,
} from 'lucide-react';
import { navigate } from '../utils/router';
import DemoFooter from './DemoFooter';

export default function PortalView({
  bills,
  trialInfo,
  demoControls,
  onClientLogout,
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
      who: 'Login: manager / pass123',
      badge: placedCount > 0 ? `${placedCount} Pending Order` : 'Counter Ready',
      desc: 'Accept QR & captain orders, punch takeaway bills, split/merge tables, settle Cash & UPI, and print 58/80mm thermal receipts.',
      icon: Store,
      color: 'bg-[#fff6ec] text-[#a44513]',
    },
    {
      id: 'waiter',
      title: '2. Captain / Waiter App',
      route: '/waiter',
      who: 'Login: captain / serve123',
      badge: readyCount > 0 ? `${readyCount} Ready to Serve` : 'Floor View',
      desc: 'Take table orders across AC, Non-AC & Family sections, send KOTs to kitchen, serve ready dishes, and auto-deduct stock.',
      icon: Utensils,
      color: 'bg-[#edf4eb] text-[#175540]',
    },
    {
      id: 'kitchen',
      title: '3. Kitchen Display (KDS / KOT)',
      route: '/kitchen',
      who: 'Login: kitchen / chef123',
      badge: kitchenCount > 0 ? `${kitchenCount} Cooking` : 'KOT Screen',
      desc: 'Receives live audio alerts, separates new add-on items, sets prep timers (10m/15m/25m), and toggles Sold Out dishes.',
      icon: ChefHat,
      color: 'bg-[#fff6ec] text-[#a44513]',
    },
    {
      id: 'admin',
      title: '4. Owner Analytics & Setup',
      route: '/admin',
      who: 'Login: owner / admin123',
      badge: 'Reports & Menu',
      desc: 'View live revenue analytics, Day Closing Z-Reports, inventory restock alerts, audit logs, and edit menu or bill headers.',
      icon: ShieldCheck,
      color: 'bg-[#edf4eb] text-[#175540]',
    },
    {
      id: 'customer',
      title: '5. Customer QR Menu',
      route: '/customer',
      who: 'No Login Needed (Nickname)',
      badge: 'Food Photos & QR',
      desc: 'Browse dishes with food photos, order by table & nickname, call waiter, or cancel a wrong order before cooking starts.',
      icon: QrCode,
      color: 'bg-[#fff6ec] text-[#a44513]',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f4]">
      {/* Responsive Slightly-Transparent Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#124b39]/80 backdrop-blur-md text-white px-4 sm:px-6 lg:px-8 py-3.5 border-b border-white/15 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#ffdfb3] text-[#184f38] grid place-items-center shrink-0">
                <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold tracking-tight leading-none">
                  Zentro<span className="text-[#ffc188]">POS</span>
                </div>
                <div className="text-[11px] sm:text-xs text-[#dce8dd] mt-1 flex items-center gap-1.5 flex-wrap">
                  <UserCheck className="w-3.5 h-3.5 text-[#bdde7f]" />
                  <span>
                    {trialInfo?.clientName || 'Trial Restaurant'} ({trialInfo?.username || 'client'})
                  </span>
                </div>
              </div>
            </div>

            {onClientLogout && (
              <button
                onClick={onClientLogout}
                className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Exit
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#32634e] text-[#f1f8db] text-xs font-bold hover:brightness-110 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Data
            </button>
            {onClientLogout && (
              <button
                onClick={onClientLogout}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 gc-animate-in">
        {/* RoyalPOS-style Live Architecture Intro */}
        <div className="gc-card p-5 sm:p-6 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#edf4eb] text-[#175540] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#dd651f]" />
              {demoControls?.outletPreset || 'Fine Dining'} Mode · Live Multi-Device Sync
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#183e31]">
              Launch Any POS Terminal Screen
            </h1>
            <p className="text-xs sm:text-sm text-[#526057] leading-relaxed">
              Open Captain, Manager Counter, Kitchen KDS, and Owner Admin in separate browser tabs or devices to test
              real-time restaurant order flow.
            </p>
          </div>

          {/* Animated Live Sync Mini Strip */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-2 items-center text-center bg-[#f7f8f4] p-3.5 rounded-2xl border border-[#dce2da]">
            <div className="p-2 rounded-xl bg-white border border-[#dce2da]">
              <Tablet className="w-4 h-4 mx-auto text-[#175540]" />
              <p className="text-[11px] font-bold text-[#183e31] mt-1">Captain</p>
            </div>
            <div className="space-y-1">
              <div className="h-0.5 w-full gc-flow-line" />
              <div className="p-2 rounded-xl bg-[#124b39] text-white">
                <Monitor className="w-4 h-4 mx-auto text-[#ffc188]" />
                <p className="text-[11px] font-bold mt-1">Counter</p>
              </div>
              <div className="h-0.5 w-full gc-flow-line" />
            </div>
            <div className="p-2 rounded-xl bg-[#fff6ec] border border-[#f5d5be]">
              <ChefHat className="w-4 h-4 mx-auto text-[#dd651f]" />
              <p className="text-[11px] font-bold text-[#183e31] mt-1">Kitchen</p>
            </div>
          </div>
        </div>

        {/* Quick 60-Second Guided Walkthrough */}
        <div className="gc-card p-4 sm:p-5 bg-white border border-[#dce2da] space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#175540]">
            How to Test Zentro POS in 60 Seconds (Follow Step 1 → 4)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {[
              { step: '1. Captain (captain / serve123)', text: 'Pick AC/Family table & punch order', route: '/waiter' },
              { step: '2. Counter (manager / pass123)', text: 'Accept order, split/merge & thermal print', route: '/manager' },
              { step: '3. Kitchen (kitchen / chef123)', text: 'Set prep timer & mark Ready', route: '/kitchen' },
              { step: '4. Admin (owner / admin123)', text: 'Check reports, logs & bill setup', route: '/admin' },
            ].map((item) => (
              <button
                key={item.step}
                onClick={() => navigate(item.route)}
                className="p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da] hover:border-[#175540] text-left transition cursor-pointer"
              >
                <p className="font-bold text-[#183e31]">{item.step}</p>
                <p className="text-[11px] text-[#66726b] mt-0.5">{item.text}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Responsive 4 Role Cards (1 col mobile, 2 col tablet/laptop, 4 col xl) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {roles.map((r, idx) => {
            const Icon = r.icon;
            return (
              <div
                key={r.id}
                className="gc-card gc-card-hover p-5 sm:p-6 flex flex-col justify-between space-y-4 gc-animate-in"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl grid place-items-center shrink-0 ${r.color}`}>
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#f7f8f4] border border-[#dce2da] text-[#183e31]">
                      {r.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#183e31]">{r.title}</h2>
                    <p className="text-xs font-bold text-[#dd651f] mt-0.5">{r.who}</p>
                    <p className="text-xs text-[#526057] mt-2 leading-relaxed">{r.desc}</p>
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
                    Tab <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Scenario Simulator */}
        <div className="gc-card p-4 sm:p-5 space-y-3 bg-[#edf4eb] border-[#d9e3d7]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#183e31]">
            <Zap className="w-4 h-4 text-[#dd651f]" />
            Quick Trial Scenarios (Test Instant Sync)
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
            {[
              { id: 'qr', label: '📱 Simulate Table QR Order (Premium) → Open Manager' },
              { id: 'captain', label: '🍽️ Simulate Captain Table Order → Open Manager' },
              { id: 'takeaway', label: '🛍️ Simulate Walk-In Takeaway Order → Open Kitchen' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => onSimulateScenario(s.id)}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#dce2da] text-xs font-bold text-[#183e31] hover:border-[#175540] cursor-pointer transition text-left sm:text-center"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </main>
      <DemoFooter />
    </div>
  );
}
