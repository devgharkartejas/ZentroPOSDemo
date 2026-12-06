import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  BellRing,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES, TABLES } from '../data/posData';
import { calcBillTotals, formatBillTitle, isActiveStatus } from '../utils/billUtils';

export default function CustomerView({
  menu,
  bills,
  onPlaceOrder,
  onCancelBeforeCooking,
  onCallWaiter,
}) {
  const [selectedTable, setSelectedTable] = useState('Table 4');
  const [nickname, setNickname] = useState('Rahul');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sizeChoice, setSizeChoice] = useState({});
  const [cart, setCart] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [activeBillId, setActiveBillId] = useState(null);

  const tableInfo = TABLES.find((t) => t.id === selectedTable);

  // Find active bill for this table + nickname
  const myActiveBill =
    bills.find((b) => b.id === activeBillId && isActiveStatus(b.status)) ||
    bills.find(
      (b) =>
        b.table === selectedTable &&
        b.nickname.toLowerCase() === (nickname.trim() || 'Guest').toLowerCase() &&
        isActiveStatus(b.status)
    ) ||
    null;

  const filteredMenu = menu.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (dish, size, price) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuId === dish.id && i.size === size);
      if (existing) {
        return prev.map((i) => (i.uid === existing.uid ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          uid: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          menuId: dish.id,
          name: dish.name,
          image: dish.image,
          size,
          price,
          qty: 1,
          note: noteInput.trim(),
        },
      ];
    });
    setNoteInput('');
  };

  const updateCartQty = (uid, delta) => {
    setCart((prev) =>
      prev.map((i) => (i.uid === uid ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
    );
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleSubmitOrder = () => {
    if (cart.length === 0) return;
    const id = onPlaceOrder({
      existingBillId: myActiveBill?.id || null,
      table: selectedTable,
      nickname: nickname.trim() || 'Guest',
      items: cart,
      source: 'QR Menu',
    });
    setActiveBillId(id);
    setCart([]);
  };

  const canCancelBeforeCooking =
    myActiveBill && (myActiveBill.status === 'Placed' || myActiveBill.status === 'Accepted');

  return (
    <div className="space-y-6">
      {/* Customer Table & Nickname Header */}
      <div className="gc-card p-4 sm:p-5 bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#66726b] mb-1">Table &amp; Section</label>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="p-2 rounded-xl border border-[#dce2da] bg-[#f7f8f4] text-xs font-bold text-[#183e31]"
            >
              {TABLES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} ({t.section})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#66726b] mb-1">Your Nickname (No Login Needed)</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Rahul"
              className="p-2 rounded-xl border border-[#dce2da] bg-white text-xs font-bold text-[#183e31] w-36"
            />
          </div>
          {tableInfo && (
            <span className="mt-4 px-2.5 py-1 rounded-full bg-[#edf4eb] text-[#175540] text-[11px] font-bold">
              {tableInfo.section} · {tableInfo.seats} Seats
            </span>
          )}
        </div>

        <button
          onClick={() => onCallWaiter(selectedTable)}
          className="px-4 py-2.5 rounded-xl bg-[#fff6ec] border border-[#eebd96] text-[#a44513] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95"
        >
          <BellRing className="w-4 h-4" /> Call Waiter
        </button>
      </div>

      {/* Live Order Status Card (with Wrong Order Cancel before cooking) */}
      {myActiveBill && (
        <div className="gc-card p-4 sm:p-5 border-2 border-[#175540] bg-[#edf4eb]/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#dd651f]" />
              <span className="font-bold text-sm text-[#183e31]">
                Your Active Bill: {formatBillTitle(myActiveBill)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#175540] text-white text-xs font-bold">
                Status: {myActiveBill.status}
              </span>
              {myActiveBill.etaMinutes > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#dce2da] text-xs font-bold text-[#a44513] inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> ~{myActiveBill.etaMinutes}m
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {myActiveBill.items.map((item) => {
              const dishImg = menu.find((m) => m.id === item.menuId)?.image || '/assets/thali.jpg';
              return (
                <div
                  key={item.uid}
                  className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-[#dce2da] text-xs"
                >
                  <img src={dishImg} alt={item.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                  <span className="font-semibold text-[#183e31]">
                    {item.qty}x {item.name} {item.size === 'Half' ? '(Half)' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#c8dac5] text-xs">
            <span className="font-bold text-[#183e31]">
              Bill Total (incl. GST): ₹{calcBillTotals(myActiveBill).total}
            </span>
            {canCancelBeforeCooking ? (
              <button
                onClick={() => onCancelBeforeCooking(myActiveBill.id)}
                className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-red-100"
              >
                <XCircle className="w-3.5 h-3.5" /> Wrong Order? Cancel Before Cooking
              </button>
            ) : (
              <span className="text-[11px] text-[#66726b] font-semibold">
                Cooking started — ask Captain or Counter Manager to modify.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Menu Grid + Cart */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Menu with Food Images */}
        <div className="lg:col-span-8 gc-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-lg text-[#183e31]">Menu (Tap to Order)</h2>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#dce2da] bg-white w-full sm:w-64">
              <Search className="w-4 h-4 text-[#66726b]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  category === cat
                    ? 'gc-btn-green'
                    : 'bg-[#f7f8f4] border border-[#dce2da] text-[#526057] hover:border-[#175540]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {filteredMenu.map((dish) => {
              const soldOut = dish.stock <= 0;
              const chosenSize = dish.priceHalf && sizeChoice[dish.id] === 'Half' ? 'Half' : 'Full';
              const price = chosenSize === 'Half' ? dish.priceHalf : dish.priceFull;

              return (
                <div
                  key={dish.id}
                  className={`h-full rounded-xl border border-[#dce2da] overflow-hidden bg-white flex flex-col gc-card-hover ${
                    soldOut ? 'opacity-55' : ''
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#edebe0]">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover object-center block" />
                    {soldOut && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                        Sold Out
                      </span>
                    )}
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] text-[#66726b]">
                        <span
                          className={`w-3 h-3 border rounded-xs inline-grid place-items-center ${
                            dish.isVeg ? 'border-[#47914d]' : 'border-red-600'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dish.isVeg ? 'bg-[#478d4c]' : 'bg-red-600'}`} />
                        </span>
                        <span className="truncate">{dish.category}</span>
                      </div>
                      <h3 className="font-bold text-xs sm:text-sm text-[#183e31] leading-snug">{dish.name}</h3>
                      {dish.priceHalf && (
                        <div className="flex gap-1">
                          {['Full', 'Half'].map((sz) => (
                            <button
                              key={sz}
                              onClick={() => setSizeChoice((p) => ({ ...p, [dish.id]: sz }))}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                                chosenSize === sz
                                  ? 'gc-btn-green border-transparent'
                                  : 'bg-[#f7f8f4] border-[#dce2da] text-[#66726b]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-sm text-[#183e31]">₹{price}</span>
                      <button
                        disabled={soldOut}
                        onClick={() => addToCart(dish, chosenSize, price)}
                        className="px-2.5 py-1.5 rounded-lg gc-btn-orange text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart Summary */}
        <div className="lg:col-span-4 gc-card p-4 sm:p-5 space-y-4 sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#183e31] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#175540]" /> Your Tray
            </h3>
            <span className="text-xs font-bold text-[#66726b]">{cart.length} item(s)</span>
          </div>

          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Cooking note for next item (e.g. Less spicy)"
            className="w-full p-2.5 rounded-xl border border-[#dce2da] text-xs"
          />

          {cart.length === 0 ? (
            <p className="text-xs text-[#66726b] py-6 text-center">
              Tap <strong>+ Add</strong> on any dish photo to build your order.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.uid} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#f7f8f4] border border-[#dce2da] text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={item.image} alt={item.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-[#183e31] truncate">
                        {item.name} {item.size === 'Half' ? '(Half)' : ''}
                      </p>
                      <p className="text-[#66726b]">₹{item.price * item.qty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => updateCartQty(item.uid, -1)}
                      className="w-6 h-6 rounded-md bg-white border border-[#dce2da] grid place-items-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold w-4 text-center">{item.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.uid, 1)}
                      className="w-6 h-6 rounded-md bg-white border border-[#dce2da] grid place-items-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateCartQty(item.uid, -item.qty)}
                      className="w-6 h-6 rounded-md text-red-600 hover:bg-red-50 grid place-items-center cursor-pointer"
                      title="Remove wrong item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#dce2da] space-y-2">
            <div className="flex justify-between text-sm font-extrabold text-[#183e31]">
              <span>Subtotal</span>
              <span>₹{cartTotal}</span>
            </div>
            <button
              disabled={cart.length === 0}
              onClick={handleSubmitOrder}
              className="w-full py-3 rounded-xl gc-btn-green text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {myActiveBill ? 'Add to My Existing Bill' : 'Place Order to Kitchen'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
