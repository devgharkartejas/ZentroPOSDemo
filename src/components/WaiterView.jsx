import React, { useState } from 'react';
import { Utensils, BellRing, CheckCircle2, Plus, Search, Minus, Trash2, XCircle } from 'lucide-react';
import { CATEGORIES, TABLES, TABLE_SECTIONS } from '../data/posData';
import { formatBillTitle, isActiveStatus } from '../utils/billUtils';

export default function WaiterView({
  bills,
  menu,
  waiterCalls,
  onMarkServed,
  onResolveWaiterCall,
  onResolveCall,
  onCreateWaiterOrder,
  onPlaceManualOrder,
  onCancelBeforeCooking,
}) {
  const [sectionFilter, setSectionFilter] = useState('All');
  const [selectedTable, setSelectedTable] = useState('Table 2');
  const [guestName, setGuestName] = useState('Walk-in');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sizeChoice, setSizeChoice] = useState({});
  const [cart, setCart] = useState([]);

  const resolveCall = onResolveCall || onResolveWaiterCall;
  const filteredTables = TABLES.filter((t) => {
    if (sectionFilter === 'All') return true;
    if (sectionFilter === 'AC' || sectionFilter === 'Non-AC') return t.ac === sectionFilter;
    return t.family === sectionFilter;
  });

  const filteredMenu = menu.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const readyBills = bills.filter((b) => b.status === 'Ready');
  const activeBills = bills.filter((b) => isActiveStatus(b.status));

  const addToCart = (dish, size, price) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuId === dish.id && i.size === size);
      if (existing) {
        return prev.map((i) => (i.uid === existing.uid ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          uid: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          menuId: dish.id,
          name: dish.name,
          image: dish.image,
          size,
          price,
          qty: 1,
          note: '',
        },
      ];
    });
  };

  const updateCartQty = (uid, delta) => {
    setCart((prev) =>
      prev.map((i) => (i.uid === uid ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
    );
  };

  const handleSendOrder = () => {
    if (cart.length === 0) return;
    if (onPlaceManualOrder) {
      onPlaceManualOrder({
        table: selectedTable,
        nickname: guestName.trim() || 'Walk-in',
        items: cart,
      });
    } else if (onCreateWaiterOrder && cart[0]) {
      const dish = menu.find((m) => m.id === cart[0].menuId);
      if (dish) onCreateWaiterOrder(selectedTable, guestName.trim() || 'Walk-in', dish);
    }
    setCart([]);
  };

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
                  onClick={() => resolveCall?.(call.id)}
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
          <p className="py-6 text-center text-sm text-[#66726b]">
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
                <ul className="text-xs space-y-1.5 text-[#202e26]">
                  {bill.items.map((i) => {
                    const img = menu.find((m) => m.id === i.menuId)?.image || '/assets/thali.jpg';
                    return (
                      <li key={i.uid} className="flex items-center gap-2">
                        <img src={img} alt={i.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                        <span>
                          <strong>{i.qty}x</strong> {i.name} {i.size === 'Half' ? '(Half)' : ''}
                        </span>
                      </li>
                    );
                  })}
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

      {/* Tableside Order Entry WITH FOOD IMAGES + Tables by Section */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 gc-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-[#183e31]">Captain Tableside Menu (Tap Dish to Add)</h3>
              <p className="text-xs text-[#66726b]">Visual dish cards with photos for fast, mistake-free ordering.</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dce2da] bg-white w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-[#66726b]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dish..."
                className="w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                  category === cat
                    ? 'gc-btn-green'
                    : 'bg-[#f7f8f4] border border-[#dce2da] text-[#526057] hover:border-[#175540]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {filteredMenu.map((dish) => {
              const soldOut = dish.stock <= 0;
              const chosenSize = dish.priceHalf && sizeChoice[dish.id] === 'Half' ? 'Half' : 'Full';
              const price = chosenSize === 'Half' ? dish.priceHalf : dish.priceFull;

              return (
                <div
                  key={dish.id}
                  className={`h-full rounded-xl border border-[#dce2da] overflow-hidden bg-white flex flex-col ${
                    soldOut ? 'opacity-50' : ''
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#edebe0]">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover object-center block" />
                    {soldOut && (
                      <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                        Out
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                      <p className="font-bold text-xs text-[#183e31] leading-snug line-clamp-2">{dish.name}</p>
                      {dish.priceHalf && (
                        <div className="flex gap-1">
                          {['Full', 'Half'].map((sz) => (
                            <button
                              key={sz}
                              onClick={() => setSizeChoice((p) => ({ ...p, [dish.id]: sz }))}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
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
                      <span className="text-xs font-extrabold text-[#183e31]">₹{price}</span>
                      <button
                        disabled={soldOut}
                        onClick={() => addToCart(dish, chosenSize, price)}
                        className="px-2 py-1 rounded-lg gc-btn-orange text-[11px] font-bold disabled:opacity-40 cursor-pointer"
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

        {/* Right: Table Tray + Section Overview */}
        <div className="lg:col-span-5 space-y-5">
          <div className="gc-card p-5 space-y-3 text-sm">
            <h3 className="font-bold text-base text-[#183e31]">New Table Order Tray</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white font-semibold text-xs"
              >
                {filteredTables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} ({t.section})
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest nickname"
                className="w-full p-2.5 rounded-xl border border-[#dce2da] bg-white text-xs"
              />
            </div>

            {cart.length === 0 ? (
              <p className="text-xs text-[#66726b] py-4 text-center bg-[#f7f8f4] rounded-xl border border-dashed border-[#dce2da]">
                Tap <strong>+ Add</strong> on any dish photo on the left.
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.uid} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#f7f8f4] border border-[#dce2da] text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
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
                        className="w-6 h-6 rounded bg-white border border-[#dce2da] grid place-items-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold w-4 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateCartQty(item.uid, 1)}
                        className="w-6 h-6 rounded bg-white border border-[#dce2da] grid place-items-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateCartQty(item.uid, -item.qty)}
                        className="w-6 h-6 rounded text-red-600 hover:bg-red-50 grid place-items-center cursor-pointer"
                        title="Remove wrong item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              disabled={cart.length === 0}
              onClick={handleSendOrder}
              className="w-full py-2.5 rounded-xl gc-btn-orange font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Send Order to Counter &amp; Kitchen
            </button>
          </div>

          <div className="gc-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-[#183e31]">Tables by Section (AC / Non-AC &amp; Family)</h3>
              <div className="flex flex-wrap gap-1">
                {TABLE_SECTIONS.map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setSectionFilter(sec)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition ${
                      sectionFilter === sec
                        ? 'bg-[#175540] text-white'
                        : 'bg-[#f7f8f4] border border-[#dce2da] text-[#526057]'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {filteredTables.map((t) => {
                const tableBills = activeBills.filter((b) => b.table === t.id);
                return (
                  <div key={t.id} className="p-3 rounded-xl border border-[#dce2da] bg-[#f7f8f4]">
                    <div className="flex justify-between items-center gap-1">
                      <div>
                        <span className="font-bold text-xs text-[#183e31]">{t.id}</span>
                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-white border border-[#dce2da] text-[10px] font-bold text-[#175540]">
                          {t.section}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tableBills.length > 0 ? 'bg-[#fff1df] text-[#98501b]' : 'bg-[#edf4eb] text-[#175540]'
                        }`}
                      >
                        {tableBills.length > 0 ? `${tableBills.length} Bill` : 'Free'}
                      </span>
                    </div>
                    {tableBills.map((b) => (
                      <div key={b.id} className="flex items-center justify-between gap-1 text-[11px] text-[#66726b] mt-1">
                        <span>
                          • {b.nickname} #{b.id} — <strong>{b.status}</strong>
                        </span>
                        {(b.status === 'Placed' || b.status === 'Accepted') && onCancelBeforeCooking && (
                          <button
                            onClick={() => onCancelBeforeCooking(b.id)}
                            className="text-red-600 hover:underline font-bold inline-flex items-center gap-0.5 cursor-pointer"
                            title="Cancel wrong order before cooking"
                          >
                            <XCircle className="w-3 h-3" /> Cancel
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
