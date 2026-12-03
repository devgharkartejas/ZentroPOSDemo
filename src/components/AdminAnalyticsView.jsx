import React from 'react';
import { TrendingUp, PieChart, Award, ShieldAlert, Banknote, Smartphone } from 'lucide-react';
import { DEMO_WEEKLY_SALES } from '../data/posData';
import { calcBillTotals, isActiveStatus } from '../utils/billUtils';

export default function AdminAnalyticsView({ bills, menu }) {
  const paidBills = bills.filter((b) => b.status === 'Paid');
  const todaySales = paidBills.reduce((s, b) => s + calcBillTotals(b).total, 0);
  const avgBill = paidBills.length ? Math.round(todaySales / paidBills.length) : 0;

  const cashTotal = bills
    .filter((b) => b.status === 'Paid' || isActiveStatus(b.status))
    .flatMap((b) => b.payments || [])
    .filter((p) => p.mode.toLowerCase().includes('cash'))
    .reduce((s, p) => s + p.amount, 0);

  const upiTotal = bills
    .filter((b) => b.status === 'Paid' || isActiveStatus(b.status))
    .flatMap((b) => b.payments || [])
    .filter((p) => p.mode.toLowerCase().includes('upi'))
    .reduce((s, p) => s + p.amount, 0);

  const totalCollected = Math.max(1, cashTotal + upiTotal);
  const upiPct = Math.round((upiTotal / totalCollected) * 100);
  const cashPct = 100 - upiPct;

  // Category-wise sales from all non-cancelled bills
  const validBills = bills.filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected');
  const categoryTotals = {};
  const dishSales = {};

  validBills.forEach((b) => {
    b.items.forEach((item) => {
      const m = menu.find((x) => x.id === item.menuId);
      const cat = m?.category || 'Other';
      const amt = item.price * item.qty;
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
      dishSales[item.name] = (dishSales[item.name] || 0) + item.qty;
    });
  });

  const topDishes = Object.entries(dishSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const categoryEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const maxCatAmt = Math.max(1, ...categoryEntries.map((c) => c[1]));
  const maxWeekly = Math.max(...DEMO_WEEKLY_SALES.map((d) => d.sales));

  const fraudMetrics = {
    cancelled: bills.filter((b) => b.status === 'Cancelled').length,
    rejected: bills.filter((b) => b.status === 'Rejected').length,
    unpaid: bills.filter((b) => b.status === 'Unpaid').length,
    discounts: bills.reduce((s, b) => s + (b.discount || 0), 0),
  };

  return (
    <div className="space-y-6 gc-animate-in">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gc-card gc-card-hover p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Today&apos;s Paid Revenue</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#183e31] mt-1">₹{todaySales}</p>
          <p className="text-xs text-[#175540] font-semibold mt-1">{paidBills.length} settled bills</p>
        </div>
        <div className="gc-card gc-card-hover p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Avg. Order Value</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#183e31] mt-1">₹{avgBill}</p>
          <p className="text-xs text-[#66726b] mt-1">Per customer bill</p>
        </div>
        <div className="gc-card gc-card-hover p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Weekly Revenue (Demo)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#183e31] mt-1">
            ₹{DEMO_WEEKLY_SALES.reduce((s, d) => s + d.sales, 0).toLocaleString()}
          </p>
          <p className="text-xs text-[#175540] font-semibold mt-1">+14% vs last week</p>
        </div>
        <div className="gc-card gc-card-hover p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Discounts &amp; Exceptions</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#dd651f] mt-1">₹{fraudMetrics.discounts}</p>
          <p className="text-xs text-[#66726b] mt-1">
            {fraudMetrics.cancelled + fraudMetrics.rejected} cancelled/rejected
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Weekly Sales Bar Chart */}
        <div className="lg:col-span-7 gc-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#175540]" />
              Weekly Sales Trend (7 Days)
            </h3>
            <span className="text-xs text-[#66726b] font-semibold">Hover bars for details</span>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-[#dce2da] pb-2">
            {DEMO_WEEKLY_SALES.map((d) => {
              const heightPct = Math.round((d.sales / maxWeekly) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="relative w-full flex justify-center items-end h-full">
                    <span className="opacity-0 group-hover:opacity-100 transition text-[10px] font-bold bg-[#183e31] text-white px-2 py-0.5 rounded absolute -top-6 whitespace-nowrap">
                      ₹{d.sales} ({d.orders})
                    </span>
                    <div
                      className="w-full max-w-[38px] rounded-t-lg bg-[#175540] group-hover:bg-[#dd651f] transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#526057]">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown & Payment Split */}
        <div className="lg:col-span-5 space-y-5">
          <div className="gc-card p-5 space-y-3">
            <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[#dd651f]" />
              Category-Wise Sales (Live Orders)
            </h3>
            <div className="space-y-2.5 text-xs">
              {categoryEntries.map(([cat, amt]) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between font-bold text-[#183e31]">
                    <span>{cat}</span>
                    <span>₹{amt}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#edf4eb] overflow-hidden">
                    <div
                      className="h-full bg-[#175540] rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((amt / maxCatAmt) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="gc-card p-5 space-y-3">
            <h3 className="font-bold text-base text-[#183e31]">UPI vs. Cash Collection</h3>
            <div className="w-full h-3.5 rounded-full bg-[#edf4eb] overflow-hidden flex">
              <div className="bg-[#175540] h-full transition-all" style={{ width: `${upiPct}%` }} />
              <div className="bg-[#dd651f] h-full transition-all" style={{ width: `${cashPct}%` }} />
            </div>
            <div className="flex justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-[#175540]">
                <Smartphone className="w-3.5 h-3.5" /> UPI: ₹{upiTotal} ({upiPct}%)
              </span>
              <span className="inline-flex items-center gap-1 text-[#dd651f]">
                <Banknote className="w-3.5 h-3.5" /> Cash: ₹{cashTotal} ({cashPct}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Dishes + Fraud Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="gc-card p-5 space-y-3">
          <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#dd651f]" />
            Top Selling Dishes Today
          </h3>
          <div className="divide-y divide-[#e5e8e1] text-sm">
            {topDishes.map(([name, qty], idx) => (
              <div key={name} className="py-2.5 flex items-center justify-between">
                <span className="font-semibold text-[#183e31]">
                  <span className="text-xs font-bold text-[#66726b] mr-2">#{idx + 1}</span>
                  {name}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#edf4eb] text-[#175540]">
                  {qty} ordered
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="gc-card p-5 space-y-3">
          <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#dd651f]" />
            Fraud &amp; Exception Summary
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da]">
              <p className="text-[#66726b] font-semibold">Cancelled Bills</p>
              <p className="text-xl font-bold text-[#183e31] mt-0.5">{fraudMetrics.cancelled}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#f7f8f4] border border-[#dce2da]">
              <p className="text-[#66726b] font-semibold">Rejected Fake Orders</p>
              <p className="text-xl font-bold text-[#183e31] mt-0.5">{fraudMetrics.rejected}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#fff6ec] border border-[#eebd96]">
              <p className="text-[#a44513] font-semibold">Unpaid Exits</p>
              <p className="text-xl font-bold text-[#a44513] mt-0.5">{fraudMetrics.unpaid}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#fff6ec] border border-[#eebd96]">
              <p className="text-[#a44513] font-semibold">Total Discounts</p>
              <p className="text-xl font-bold text-[#a44513] mt-0.5">₹{fraudMetrics.discounts}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
