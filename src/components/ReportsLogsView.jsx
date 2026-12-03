import React, { useState } from 'react';
import {
  BarChart3,
  AlertTriangle,
  RotateCcw,
  Receipt,
  History,
  Package,
} from 'lucide-react';
import { calcBillTotals, formatBillTitle, isActiveStatus } from '../utils/billUtils';
import { ReceiptModal, ReasonModal } from './BillModals';

export default function ReportsLogsView({
  bills,
  menu,
  logs,
  billConfig,
  onReopenPaidBill,
  onRestockItem,
  onOpenManagerBill,
}) {
  const [receiptBill, setReceiptBill] = useState(null);
  const [reopenTarget, setReopenTarget] = useState(null);

  const openBills = bills.filter((b) => isActiveStatus(b.status));
  const paidBills = bills.filter((b) => b.status === 'Paid');
  const unpaidBills = bills.filter((b) => b.status === 'Unpaid');
  const cancelledBills = bills.filter((b) => b.status === 'Cancelled' || b.status === 'Rejected');

  const totalSales = paidBills.reduce((s, b) => s + calcBillTotals(b).total, 0);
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

  return (
    <div className="space-y-6">
      {/* Day Closing Warning for Forgotten Open Bills */}
      {openBills.length > 0 && (
        <div className="gc-card p-4 border-2 border-[#eebd96] bg-[#fff6ec] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#a44513]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div className="text-sm">
              <p className="font-bold">
                Day Closing Check: {openBills.length} Open Bill(s) Still Pending
              </p>
              <p className="text-xs">
                Review open tables before closing the day so no bill is forgotten.
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenManagerBill(openBills[0].id)}
            className="px-4 py-2 rounded-xl gc-btn-orange text-xs font-bold cursor-pointer"
          >
            Review Open Bills
          </button>
        </div>
      )}

      {/* Day Closing Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="gc-card p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Total Paid Sales</p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">₹{totalSales}</p>
          <p className="text-xs text-[#175540] font-semibold mt-0.5">{paidBills.length} paid bills</p>
        </div>
        <div className="gc-card p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">UPI Collected</p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">₹{upiTotal}</p>
          <p className="text-xs text-[#66726b] mt-0.5">Incl. partial UPI</p>
        </div>
        <div className="gc-card p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Cash Collected</p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">₹{cashTotal}</p>
          <p className="text-xs text-[#66726b] mt-0.5">Incl. partial Cash</p>
        </div>
        <div className="gc-card p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Unpaid Bills</p>
          <p className="text-2xl font-bold text-[#dd651f] mt-1">{unpaidBills.length}</p>
          <p className="text-xs text-[#66726b] mt-0.5">Not counted in money</p>
        </div>
        <div className="gc-card p-4">
          <p className="text-xs font-bold text-[#66726b] uppercase">Cancelled / Rejected</p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">{cancelledBills.length}</p>
          <p className="text-xs text-[#66726b] mt-0.5">Kept in permanent record</p>
        </div>
      </div>

      {/* All Bills Record (No Permanent Deletion) */}
      <div className="gc-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#175540]" />
          <div>
            <h2 className="font-bold text-lg text-[#183e31]">All Bills Record (Audit Safe)</h2>
            <p className="text-xs text-[#66726b]">
              No permanent deletion — cancelled, unpaid, and paid bills stay recorded. Marked Paid by mistake? Reopen
              with a reason.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#dce2da] text-xs font-bold text-[#66726b] uppercase">
                <th className="py-2.5 px-3">Bill</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Payments</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e8e1]">
              {bills.map((b) => {
                const { total } = calcBillTotals(b);
                return (
                  <tr key={b.id} className="hover:bg-[#f7f8f4]">
                    <td className="py-2.5 px-3 font-bold text-[#183e31]">{formatBillTitle(b)}</td>
                    <td className="py-2.5 px-3 text-xs text-[#66726b]">{b.createdAt}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          b.status === 'Paid'
                            ? 'bg-[#edf4eb] text-[#175540]'
                            : b.status === 'Unpaid' || b.status === 'Cancelled' || b.status === 'Rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-[#fff1df] text-[#98501b]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#66726b]">
                      {b.payments?.length
                        ? b.payments.map((p) => `${p.mode} ₹${p.amount}`).join(', ')
                        : b.closeReason || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-[#183e31]">₹{total}</td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      <button
                        onClick={() => setReceiptBill(b)}
                        className="text-xs font-bold text-[#175540] underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" /> Bill
                      </button>
                      {b.status === 'Paid' && (
                        <button
                          onClick={() => setReopenTarget(b)}
                          className="text-xs font-bold text-[#dd651f] underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Reopen
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Stock Table */}
        <div className="gc-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#175540]" />
            <h3 className="font-bold text-lg text-[#183e31]">Dish Stock &amp; Low-Stock Alerts</h3>
          </div>
          <div className="divide-y divide-[#e5e8e1] max-h-72 overflow-y-auto text-sm">
            {menu.map((item) => {
              const low = item.stock <= item.minStock;
              return (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img src={item.image} alt={item.name} className="w-9 h-9 rounded-lg object-cover" />
                    <div>
                      <p className="font-bold text-[#183e31]">{item.name}</p>
                      <p className={`text-xs font-semibold ${low ? 'text-[#dd651f]' : 'text-[#66726b]'}`}>
                        {item.stock === 0 ? 'Out of stock!' : `${item.stock} plates left`}
                        {low && item.stock > 0 ? ' (Low stock)' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onRestockItem(item.id, 10)}
                    className="px-3 py-1 rounded-lg gc-btn-green text-xs font-bold cursor-pointer"
                  >
                    +10 Restock
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Log */}
        <div className="gc-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#175540]" />
            <h3 className="font-bold text-lg text-[#183e31]">Activity Log (Who Did What)</h3>
          </div>
          <div className="divide-y divide-[#e5e8e1] max-h-72 overflow-y-auto text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                <div>
                  <span className="font-bold text-[#175540] mr-1.5">[{log.user}]</span>
                  <span className="text-[#202e26]">{log.action}</span>
                </div>
                <span className="text-[#66726b] whitespace-nowrap">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ReceiptModal bill={receiptBill} billConfig={billConfig} onClose={() => setReceiptBill(null)} />

      {reopenTarget && (
        <ReasonModal
          title={`Reopen ${formatBillTitle(reopenTarget)}`}
          description="If a bill was marked Paid by mistake, reopening it moves it back to Served and logs the reason."
          confirmLabel="Reopen Bill"
          onClose={() => setReopenTarget(null)}
          onConfirm={(reason) => onReopenPaidBill(reopenTarget.id, reason)}
        />
      )}
    </div>
  );
}
