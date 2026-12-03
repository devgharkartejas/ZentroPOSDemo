import React, { useState } from 'react';
import { Utensils, BellRing, CheckCircle2, Plus } from 'lucide-react';
import { TABLES } from '../data/posData';
import { formatBillTitle, isActiveStatus } from '../utils/billUtils';

export default function WaiterView({
  bills,
  menu,
  waiterCalls,
  onMarkServed,
  onResolveWaiterCall,
  onCreateWaiterOrder,
}) {
  const [selectedTable, setSelectedTable] = useState('Table 2');
  const [guestName, setGuestName] = useState('Walk-in');
  const [quickDishId, setQuickDishId] = useState(menu[0]?.id || 'm1');

  const readyBills = bills.filter((b) => b.status === 'Ready');
  const activeBills = bills.filter((b) => isActiveStatus(b.status));

  return (
    <div className="space-y-6">
      {/* Call Waiter Alerts */}
      {waiterCalls.length > 0 && (
        <div className="gc-card p-4 border-2 border-[#dd651f] bg-[#fff6ec] space-y-2.5">
          <div className="flex items-center gap-2 text-[#a44513] font-bold text-sm">
            <BellRing className="w-5 h-5 animate-bounce" />
            <span>Customer Call-Waiter Alerts ({waiterCalls.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {waiterCalls.map((call) => (
              <div
                key={call.id}
                className="bg-white px-3 py-2 rounded-xl border border-[#eebd96] flex items-center gap-3 text-xs"
              >
                <span className="font-bold text-[#183e31]">
                  {call.table} ({call.time})
                </span>
                <button
                  onClick={() => onResolveWaiterCall(call.id)}
                  className="px-2.5 py-1 rounded-lg gc-btn-green font-bold cursor-pointer"
                >
                  Attended ✓
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ready to Serve Queue */}
      <div className="gc-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#175540]" />
            <div>
              <h2 className="font-bold text-lg text-[#183e31]">Ready to Serve (From Kitchen)</h2>
              <p className="text-xs text-[#66726b]">Pick up food from kitchen and tap Served at the table.</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold gc-pale border text-[#175540]">
            {readyBills.length} Ready
          </span>
        </div>

        {readyBills.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#66726b]">
            No dishes waiting for pickup right now.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {readyBills.map((bill) => (
              <div key={bill.id} className="p-4 rounded-xl border-2 border-[#175540] bg-[#edf4eb] space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#183e31]">{formatBillTitle(bill)}</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#175540] text-white">Ready</span>
                </div>
                <ul className="text-xs space-y-1 text-[#202e26]">
                  {bill.items.map((i) => (
                    <li key={i.uid}>
                      <strong>{i.qty}x</strong> {i.name} {i.size === 'Half' ? '(Half)' : ''}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onMarkServed(bill.id)}
                  className="w-full py-2.5 rounded-xl gc-btn-green font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Mark Served to Table
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Table-Side Order Entry (Customer Has No Phone) */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 gc-card p-5 space-y-3 text-sm">
          <h3 className="font-bold text-base text-[#183e31]">Captain Tableside Order Entry</h3>
          <p className="text-xs text-[#66726b]">
            Take table-wise orders on your phone or tablet and send KOTs straight to Counter &amp; Kitchen.
          </p>

          <select
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold"
          >
            {TABLES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Guest nickname"
            className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white"
          />

          <select
            value={quickDishId}
            onChange={(e) => setQuickDishId(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold"
          >
            {menu
              .filter((m) => m.stock > 0)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (₹{m.priceFull})
                </option>
              ))}
          </select>

          <button
            onClick={() => {
              const dish = menu.find((m) => m.id === quickDishId);
              if (dish) onCreateWaiterOrder(selectedTable, guestName || 'Walk-in', dish);
            }}
            className="w-full py-2.5 rounded-xl gc-btn-orange font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Send Order to Kitchen
          </button>
        </div>

        <div className="lg:col-span-7 gc-card p-5 space-y-3">
          <h3 className="font-bold text-base text-[#183e31]">Active Tables Overview</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {TABLES.map((t) => {
              const tableBills = activeBills.filter((b) => b.table === t.id);
              return (
                <div key={t.id} className="p-3 rounded-xl border border-[#dce2da] bg-[#f7f8f4]">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-[#183e31]">{t.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        tableBills.length > 0 ? 'bg-[#fff1df] text-[#98501b]' : 'bg-[#edf4eb] text-[#175540]'
                      }`}
                    >
                      {tableBills.length > 0 ? `${tableBills.length} Active Bill(s)` : 'Free'}
                    </span>
                  </div>
                  {tableBills.map((b) => (
                    <p key={b.id} className="text-xs text-[#66726b] mt-1">
                      • {b.nickname} #{b.id} — <strong>{b.status}</strong>
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
