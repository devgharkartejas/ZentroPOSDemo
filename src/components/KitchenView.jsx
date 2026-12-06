import React from 'react';
import { ChefHat, Clock, CheckCircle2, AlertTriangle, Utensils, Flame, BellPlus } from 'lucide-react';
import { formatBillTitle } from '../utils/billUtils';

function KitchenOrderCard({
  bill,
  menu = [],
  onSetEta,
  onSetNewBatchEta,
  onStartCooking,
  onStartNewBatch,
  onMarkReady,
  onMarkServed,
  badgeLabel,
  badgeClass,
}) {
  const newItems = bill.items.filter((i) => i.isNewBatch);
  const previousItems = bill.items.filter((i) => !i.isNewBatch);
  const hasBoth = newItems.length > 0 && previousItems.length > 0;

  return (
    <div className="rounded-xl border-2 border-[#dce2da] bg-[#f7f8f4] overflow-hidden flex flex-col justify-between gc-card-hover">
      <div>
        <div className="px-4 py-3 bg-white border-b border-[#dce2da] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-bold text-sm text-[#183e31] block truncate">{formatBillTitle(bill)}</span>
            {hasBoth && (
              <span className="text-[10px] font-bold text-[#dd651f]">
                Same Customer · New + Previous Items
              </span>
            )}
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${badgeClass}`}>
            {badgeLabel}
          </span>
        </div>

        <div className="p-4 space-y-3 text-sm">
          {/* Previous / Current Items */}
          {previousItems.length > 0 && (
            <div className="space-y-1.5">
              {hasBoth && (
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#66726b]">
                  Previous / Current Order (Timer: {bill.etaMinutes || 15}m)
                </p>
              )}
              <ul className="space-y-1.5">
                {previousItems.map((item) => {
                  const dishImg = menu.find((m) => m.id === item.menuId)?.image || '/assets/thali.jpg';
                  return (
                    <li key={item.uid} className="flex items-center gap-2.5">
                      <img src={dishImg} alt={item.name} className="w-9 h-9 rounded-lg object-cover object-center shrink-0 border border-[#dce2da]" />
                      <span className="px-2 py-0.5 rounded bg-[#175540] text-white text-xs font-bold shrink-0">
                        {item.qty}x
                      </span>
                      <div>
                        <p className="font-bold text-[#183e31]">
                          {item.name} {item.size === 'Half' ? '(Half)' : ''}
                        </p>
                        {item.note && <p className="text-xs text-[#dd651f] font-semibold">Note: {item.note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Newly Added Items for Same Customer with Separate Timer */}
          {newItems.length > 0 && (
            <div className="p-3 rounded-xl bg-[#fff6ec] border border-[#eebd96] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#a44513] uppercase">
                  🆕 New Items Added (Separate Timer)
                </span>
              </div>
              <ul className="space-y-1.5">
                {newItems.map((item) => {
                  const dishImg = menu.find((m) => m.id === item.menuId)?.image || '/assets/thali.jpg';
                  return (
                    <li key={item.uid} className="flex items-center gap-2.5">
                      <img src={dishImg} alt={item.name} className="w-9 h-9 rounded-lg object-cover object-center shrink-0 border border-[#eebd96]" />
                      <span className="px-2 py-0.5 rounded bg-[#dd651f] text-white text-xs font-bold shrink-0">
                        {item.qty}x
                      </span>
                      <div>
                        <p className="font-bold text-[#183e31]">
                          {item.name} {item.size === 'Half' ? '(Half)' : ''}
                        </p>
                        {item.note && <p className="text-xs text-[#a44513] font-semibold">Note: {item.note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-[#eebd96]">
                <span className="text-[#a44513] font-semibold">New Food Timer:</span>
                <div className="flex gap-1">
                  {[10, 15, 25].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => onSetNewBatchEta(bill.id, mins)}
                      className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                        (bill.newBatchEta || 15) === mins
                          ? 'gc-btn-orange border-transparent'
                          : 'bg-white border-[#eebd96] text-[#a44513]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onStartNewBatch(bill.id)}
                className="w-full py-1.5 rounded-lg gc-btn-orange text-xs font-bold cursor-pointer"
              >
                Start Cooking New Items
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-3 bg-white border-t border-[#dce2da] space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#66726b] font-semibold inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Order Timer:
          </span>
          <div className="flex gap-1">
            {[10, 15, 25].map((mins) => (
              <button
                key={mins}
                onClick={() => onSetEta(bill.id, mins)}
                className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                  bill.etaMinutes === mins
                    ? 'gc-btn-green border-transparent'
                    : 'bg-[#f7f8f4] border-[#dce2da] text-[#66726b]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        {bill.status === 'Accepted' && (
          <button
            onClick={() => onStartCooking(bill.id)}
            className="w-full py-2.5 rounded-xl gc-btn-orange font-bold text-sm cursor-pointer"
          >
            Start Cooking
          </button>
        )}
        {bill.status === 'Preparing' && (
          <button
            onClick={() => onMarkReady(bill.id)}
            className="w-full py-2.5 rounded-xl gc-btn-green font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Mark Ready
          </button>
        )}
        {bill.status === 'Ready' && (
          <button
            onClick={() => onMarkServed(bill.id)}
            className="w-full py-2.5 rounded-xl bg-[#183e31] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Utensils className="w-4 h-4" /> Mark Served (Deduct Stock)
          </button>
        )}
      </div>
    </div>
  );
}

export default function KitchenView({
  bills,
  menu,
  onStartCooking,
  onSetEta,
  onSetNewBatchEta,
  onStartNewBatch,
  onMarkReady,
  onMarkServed,
  onToggleStockOut,
}) {
  const newOrders = bills.filter((b) => b.status === 'Accepted' || b.items.some((i) => i.isNewBatch));
  const existingOrders = bills.filter((b) => b.status === 'Preparing' && !b.items.some((i) => i.isNewBatch));
  const readyOrders = bills.filter((b) => b.status === 'Ready');

  return (
    <div className="space-y-6">
      {/* Live Kitchen Status + Classification Summary Bar */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="gc-card p-4 border-l-4 border-l-[#dd651f]">
          <p className="text-xs font-bold text-[#a44513] uppercase flex items-center gap-1.5">
            <BellPlus className="w-4 h-4" /> New Orders / Add-On Items
          </p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">{newOrders.length}</p>
        </div>
        <div className="gc-card p-4 border-l-4 border-l-[#175540]">
          <p className="text-xs font-bold text-[#175540] uppercase flex items-center gap-1.5">
            <Flame className="w-4 h-4" /> Existing / Currently Cooking
          </p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">{existingOrders.length}</p>
        </div>
        <div className="gc-card p-4 border-l-4 border-l-[#183e31]">
          <p className="text-xs font-bold text-[#66726b] uppercase flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" /> Ready for Pickup (Live)
          </p>
          <p className="text-2xl font-bold text-[#183e31] mt-1">{readyOrders.length}</p>
        </div>
      </div>

      {/* 1. NEW ORDERS */}
      <div className="gc-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellPlus className="w-5 h-5 text-[#dd651f]" />
            <div>
              <h2 className="font-bold text-lg text-[#183e31]">New Orders &amp; Add-On Foods ({newOrders.length})</h2>
              <p className="text-xs text-[#66726b]">
                Separates brand-new orders and new items added by an existing customer, each with its own timer.
              </p>
            </div>
          </div>
        </div>
        {newOrders.length === 0 ? (
          <p className="py-5 text-center text-xs text-[#66726b]">No new unstarted orders.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {newOrders.map((bill) => (
              <KitchenOrderCard
                key={bill.id}
                bill={bill}
                menu={menu}
                onSetEta={onSetEta}
                onSetNewBatchEta={onSetNewBatchEta}
                onStartCooking={onStartCooking}
                onStartNewBatch={onStartNewBatch}
                onMarkReady={onMarkReady}
                onMarkServed={onMarkServed}
                badgeLabel={bill.items.some((i) => i.isNewBatch) ? 'NEW ITEMS' : 'NEW ORDER'}
                badgeClass="bg-[#dd651f] text-white"
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. EXISTING / COOKING ORDERS */}
      <div className="gc-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ChefHat className="w-5 h-5 text-[#175540]" />
          <div>
            <h2 className="font-bold text-lg text-[#183e31]">
              Existing / Currently Cooking Orders ({existingOrders.length})
            </h2>
            <p className="text-xs text-[#66726b]">Already in preparation — tap Mark Ready when dish is done.</p>
          </div>
        </div>
        {existingOrders.length === 0 ? (
          <p className="py-5 text-center text-xs text-[#66726b]">No orders currently cooking.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {existingOrders.map((bill) => (
              <KitchenOrderCard
                key={bill.id}
                bill={bill}
                menu={menu}
                onSetEta={onSetEta}
                onSetNewBatchEta={onSetNewBatchEta}
                onStartCooking={onStartCooking}
                onStartNewBatch={onStartNewBatch}
                onMarkReady={onMarkReady}
                onMarkServed={onMarkServed}
                badgeLabel="EXISTING · COOKING"
                badgeClass="bg-[#edf4eb] text-[#175540]"
              />
            ))}
          </div>
        )}
      </div>

      {/* 3. READY FOR PICKUP */}
      {readyOrders.length > 0 && (
        <div className="gc-card p-5 space-y-4">
          <h2 className="font-bold text-lg text-[#183e31]">Ready for Waiter Pickup ({readyOrders.length})</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {readyOrders.map((bill) => (
              <KitchenOrderCard
                key={bill.id}
                bill={bill}
                menu={menu}
                onSetEta={onSetEta}
                onSetNewBatchEta={onSetNewBatchEta}
                onStartCooking={onStartCooking}
                onStartNewBatch={onStartNewBatch}
                onMarkReady={onMarkReady}
                onMarkServed={onMarkServed}
                badgeLabel="READY"
                badgeClass="bg-[#175540] text-white"
              />
            ))}
          </div>
        </div>
      )}

      {/* Kitchen Quick Item Availability */}
      <div className="gc-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#dd651f]" />
          <div>
            <h3 className="font-bold text-base text-[#183e31]">Quick Stock / Sold-Out Control</h3>
            <p className="text-xs text-[#66726b]">
              If an item finishes in the kitchen, tap &ldquo;Sold Out&rdquo; — customers &amp; counter cannot order it.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {menu.map((dish) => {
            const out = dish.stock <= 0;
            return (
              <div
                key={dish.id}
                className="p-2.5 rounded-xl border border-[#dce2da] bg-[#f7f8f4] flex items-center gap-2.5"
              >
                <img src={dish.image} alt={dish.name} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs text-[#183e31] truncate">{dish.name}</p>
                  <p className={`text-[11px] font-bold ${out ? 'text-red-600' : 'text-[#66726b]'}`}>
                    {out ? 'Sold Out (0)' : `${dish.stock} left`}
                  </p>
                </div>
                <button
                  onClick={() => onToggleStockOut(dish.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    out ? 'gc-btn-green' : 'bg-white border border-[#dce2da] text-[#a44513]'
                  }`}
                >
                  {out ? 'Restock' : 'Sold Out'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
