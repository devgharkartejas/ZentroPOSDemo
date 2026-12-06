import React, { useState } from 'react';
import { X, Printer, CheckCircle2, Split, Merge, AlertCircle } from 'lucide-react';
import { INITIAL_BILL_CONFIG, TABLES } from '../data/posData';
import { calcBillTotals, formatBillTitle } from '../utils/billUtils';

export function ReceiptModal({ bill, billConfig = INITIAL_BILL_CONFIG, onClose }) {
  const [paperWidth, setPaperWidth] = useState('80mm'); // '58mm' | '80mm'
  if (!bill) return null;
  const { subtotal, gst, discount, total, paid, due } = calcBillTotals(bill);
  const tableInfo = TABLES.find((t) => t.id === bill.table);

  return (
    <div className="fixed inset-0 z-50 bg-[#11281e]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-[#dce2da] gc-pop-in">
        <div className="px-5 py-3.5 bg-[#124b39] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-5 h-5 text-[#bdde7f]" />
            <span>{formatBillTitle(bill)}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thermal Paper Width Switcher */}
        <div className="px-5 py-2.5 bg-[#edf4eb] border-b border-[#dce2da] flex items-center justify-between text-xs">
          <span className="font-bold text-[#183e31]">Thermal Roll:</span>
          <div className="inline-flex bg-white p-0.5 rounded-lg border border-[#dce2da]">
            {['58mm', '80mm'].map((w) => (
              <button
                key={w}
                onClick={() => setPaperWidth(w)}
                className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition ${
                  paperWidth === w ? 'bg-[#175540] text-white' : 'text-[#526057]'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 bg-[#f7f8f4] max-h-[65vh] overflow-y-auto flex justify-center">
          <div
            className={`font-mono text-xs text-[#202e26] bg-white p-4 rounded-xl border border-dashed border-[#c9d1c6] space-y-3 transition-all ${
              paperWidth === '58mm' ? 'w-[240px] text-[11px]' : 'w-full'
            }`}
          >
            <div className="text-center border-b border-dashed border-[#c9d1c6] pb-3">
              <p className="font-bold text-sm text-[#183e31]">{billConfig.restaurantName}</p>
              <p>{billConfig.tagline}</p>
              <p>{billConfig.address}</p>
              <p>Ph: {billConfig.phone}</p>
              {bill.gstEnabled && billConfig.gstin && (
                <p className="text-[11px] text-[#66726b] mt-0.5">GSTIN: {billConfig.gstin}</p>
              )}
            </div>

            <div className="flex justify-between text-[11px] border-b border-dashed border-[#c9d1c6] pb-2">
              <div>
                <p>Bill: #{bill.id}</p>
                <p>
                  Table: {bill.table} ({bill.nickname})
                </p>
                {tableInfo && <p className="font-semibold text-[#175540]">Sec: {tableInfo.section}</p>}
              </div>
              <div className="text-right">
                <p>{bill.createdAt}</p>
                <p className="font-bold">Status: {bill.status}</p>
              </div>
            </div>

          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-dashed border-[#c9d1c6] text-[#66726b]">
                <th className="py-1">Item</th>
                <th className="py-1 text-center">Qty</th>
                <th className="py-1 text-right">Amt</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item) => (
                <tr key={item.uid} className="border-b border-dotted border-[#dce2da]">
                  <td className="py-1.5 pr-2">
                    {item.name} {item.size === 'Half' ? '(Half)' : ''}
                  </td>
                  <td className="py-1.5 text-center">{item.qty}</td>
                  <td className="py-1.5 text-right">₹{item.price * item.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed border-[#c9d1c6] pt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {bill.gstEnabled && (
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span>₹{gst}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-[#175540]">
                <span>Manager Discount</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-[#183e31] border-t border-dashed border-[#c9d1c6] pt-1.5">
              <span>TOTAL</span>
              <span>₹{total}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#66726b]">
              <span>Paid so far</span>
              <span>₹{paid}</span>
            </div>
            {due > 0 && (
              <div className="flex justify-between text-[11px] font-bold text-[#dd651f]">
                <span>Balance Due</span>
                <span>₹{due}</span>
              </div>
            )}
          </div>

          <p className="text-center text-[11px] text-[#66726b] pt-2 border-t border-dashed border-[#c9d1c6]">
            {billConfig.footerNote}
          </p>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#dce2da] flex gap-2.5">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl gc-btn-green font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print {paperWidth} Thermal
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#f7f8f4] border border-[#dce2da] font-semibold text-sm cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function SplitBillModal({ bill, onClose, onRecordSplitPayment }) {
  const [mode, setMode] = useState('equal'); // 'equal' | 'items' | 'shared'
  const [peopleCount, setPeopleCount] = useState(2);
  const [payMode, setPayMode] = useState('UPI');
  const [itemAssign, setItemAssign] = useState({}); // uid -> 'A' | 'B'
  const [sharedUid, setSharedUid] = useState(bill?.items[0]?.uid || '');

  if (!bill) return null;
  const { total, due } = calcBillTotals(bill);

  const perPerson = Math.ceil(due / peopleCount);

  const personATotal = bill.items
    .filter((i) => (itemAssign[i.uid] || 'A') === 'A')
    .reduce((s, i) => s + i.price * i.qty, 0);
  const personBTotal = bill.items
    .filter((i) => itemAssign[i.uid] === 'B')
    .reduce((s, i) => s + i.price * i.qty, 0);

  const sharedItem = bill.items.find((i) => i.uid === sharedUid);
  const sharedHalf = sharedItem ? Math.ceil((sharedItem.price * sharedItem.qty) / 2) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#11281e]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-[#dce2da]">
        <div className="px-5 py-3.5 bg-[#124b39] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Split className="w-5 h-5 text-[#ffc188]" />
            <span>Split Bill · {formatBillTitle(bill)}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          <div className="flex justify-between p-3 rounded-xl gc-pale border">
            <span className="font-semibold text-[#183e31]">Bill Total: ₹{total}</span>
            <span className="font-bold text-[#dd651f]">Balance Due: ₹{due}</span>
          </div>

          {/* 3 Split Modes from POS (1).pdf */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#f1f3ed] p-1 rounded-xl">
            {[
              { id: 'equal', label: 'Split Equally' },
              { id: 'items', label: 'By Items' },
              { id: 'shared', label: 'Shared Item' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  mode === m.id ? 'bg-white text-[#175540] shadow-xs' : 'text-[#66726b]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === 'equal' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Number of friends:</span>
                <div className="flex gap-1.5">
                  {[2, 3, 4].map((n) => (
                    <button
                      key={n}
                      onClick={() => setPeopleCount(n)}
                      className={`px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                        peopleCount === n ? 'gc-btn-green border-transparent' : 'bg-white border-[#dce2da]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <p className="p-3 rounded-xl bg-[#fff6ec] border border-[#eebd96] text-[#a44513] font-bold">
                Each person pays: ₹{perPerson}
              </p>
              <div className="flex gap-2">
                {['UPI', 'Cash'].map((pm) => (
                  <button
                    key={pm}
                    onClick={() => setPayMode(pm)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                      payMode === pm ? 'gc-btn-green border-transparent' : 'bg-white border-[#dce2da]'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  onRecordSplitPayment(bill.id, Math.min(due, perPerson), `${payMode} (1/${peopleCount} split)`);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl gc-btn-orange font-bold cursor-pointer"
              >
                Record 1 Person&apos;s Share (₹{Math.min(due, perPerson)})
              </button>
            </div>
          )}

          {mode === 'items' && (
            <div className="space-y-3">
              <p className="text-xs text-[#66726b]">Tap Person A or Person B for each dish:</p>
              <div className="max-h-44 overflow-y-auto space-y-2">
                {bill.items.map((item) => {
                  const who = itemAssign[item.uid] || 'A';
                  return (
                    <div key={item.uid} className="flex items-center justify-between p-2 rounded-lg border border-[#dce2da]">
                      <span className="text-xs font-semibold">
                        {item.qty}x {item.name} (₹{item.price * item.qty})
                      </span>
                      <div className="flex gap-1">
                        {['A', 'B'].map((p) => (
                          <button
                            key={p}
                            onClick={() => setItemAssign((prev) => ({ ...prev, [item.uid]: p }))}
                            className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                              who === p ? 'gc-btn-green' : 'bg-[#f7f8f4] border border-[#dce2da]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <button
                  onClick={() => {
                    if (personATotal > 0) onRecordSplitPayment(bill.id, Math.min(due, personATotal), 'UPI (Person A)');
                    onClose();
                  }}
                  className="py-2.5 rounded-xl gc-btn-green cursor-pointer"
                >
                  Pay A&apos;s Share (₹{personATotal})
                </button>
                <button
                  onClick={() => {
                    if (personBTotal > 0) onRecordSplitPayment(bill.id, Math.min(due, personBTotal), 'Cash (Person B)');
                    onClose();
                  }}
                  className="py-2.5 rounded-xl gc-btn-orange cursor-pointer"
                >
                  Pay B&apos;s Share (₹{personBTotal})
                </button>
              </div>
            </div>
          )}

          {mode === 'shared' && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-[#66726b]">Choose shared dish to divide in 2:</label>
              <select
                value={sharedUid}
                onChange={(e) => setSharedUid(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold"
              >
                {bill.items.map((i) => (
                  <option key={i.uid} value={i.uid}>
                    {i.qty}x {i.name} — ₹{i.price * i.qty}
                  </option>
                ))}
              </select>
              {sharedItem && (
                <p className="p-3 rounded-xl bg-[#fff6ec] border border-[#eebd96] text-[#a44513] font-bold">
                  Half of {sharedItem.name} = ₹{sharedHalf} per person
                </p>
              )}
              <button
                onClick={() => {
                  if (sharedHalf > 0) {
                    onRecordSplitPayment(bill.id, Math.min(due, sharedHalf), `UPI (Shared ${sharedItem.name})`);
                  }
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl gc-btn-orange font-bold cursor-pointer"
              >
                Record Half Share (₹{Math.min(due, sharedHalf)})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MergeBillsModal({ currentBill, otherBills, onClose, onMerge }) {
  const [targetId, setTargetId] = useState(otherBills[0]?.id || '');

  if (!currentBill) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#11281e]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-[#dce2da]">
        <div className="px-5 py-3.5 bg-[#124b39] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Merge className="w-5 h-5 text-[#ffc188]" />
            <span>Merge Bills Together</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          <p className="text-[#66726b]">
            Friends ordered from separate phones but want to pay together? Combine another open bill into{' '}
            <strong className="text-[#183e31]">{formatBillTitle(currentBill)}</strong>.
          </p>

          {otherBills.length === 0 ? (
            <p className="p-3 rounded-xl bg-[#f7f8f4] text-[#66726b] text-center">No other active bills to merge.</p>
          ) : (
            <>
              <select
                value={targetId}
                onChange={(e) => setTargetId(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold"
              >
                {otherBills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {formatBillTitle(b)} (₹{calcBillTotals(b).total})
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  onMerge(currentBill.id, Number(targetId));
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl gc-btn-green font-bold cursor-pointer"
              >
                Merge Selected Bill Into #{currentBill.id}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReasonModal({ title, description, confirmLabel, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const quickReasons = [
    'Wrong Order / Mistake',
    'Wrong Table Punched',
    'Fake Outside Order',
    'Customer Changed Mind',
    'Item Out of Stock',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#11281e]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-[#dce2da] gc-pop-in">
        <div className="px-5 py-3.5 bg-[#124b39] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-5 h-5 text-[#ffc188]" />
            <span>{title}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-sm">
          <p className="text-xs text-[#66726b]">{description}</p>
          <div className="flex flex-wrap gap-1.5">
            {quickReasons.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                  reason === r
                    ? 'bg-[#175540] text-white border-transparent'
                    : 'bg-[#f7f8f4] border-[#dce2da] text-[#526057] hover:border-[#175540]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Or type custom reason..."
            className="w-full p-2.5 rounded-xl border border-[#dce2da] focus:outline-none focus:ring-2 focus:ring-[#175540] text-xs"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                onConfirm(reason.trim() || 'Manager action');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl gc-btn-orange font-bold cursor-pointer"
            >
              {confirmLabel}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#dce2da] font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
