import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  UtensilsCrossed,
  Volume2,
  BarChart3,
  Settings,
  TrendingUp,
  Sliders,
} from 'lucide-react';
import { INITIAL_BILL_CONFIG } from './data/posData';
import { formatBillTitle, nowTime } from './utils/billUtils';
import { navigate, useSpaPath } from './utils/router';
import { playAlertBeep } from './utils/soundAlert';
import { usePosStore } from './store/usePosStore';

import PortalView from './components/PortalView';
import StaffLoginGate from './components/StaffLoginGate';
import ManagerCounterView from './components/ManagerCounterView';
import KitchenView from './components/KitchenView';
import WaiterView from './components/WaiterView';
import ReportsLogsView from './components/ReportsLogsView';
import AdminAnalyticsView from './components/AdminAnalyticsView';
import OwnerSetupView from './components/OwnerSetupView';
import TrialControlView from './components/TrialControlView';
import CustomerView from './components/CustomerView';
import DemoFooter from './components/DemoFooter';

function RoleShell({ title, subtitle, activeRoute, onLogout, rightExtra, children }) {
  const navTabs = [
    { label: 'Portal', path: '/' },
    { label: 'Customer', path: '/customer' },
    { label: 'Counter', path: '/manager' },
    { label: 'Captain', path: '/waiter' },
    { label: 'Kitchen', path: '/kitchen' },
    { label: 'Admin', path: '/admin' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f4]">
      <header className="sticky top-0 z-40 bg-[#124b39]/80 backdrop-blur-md text-white min-h-[70px] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl bg-[#ffdfb3] text-[#184f38] grid place-items-center shrink-0 cursor-pointer"
            title="Go to Demo Portal"
          >
            <UtensilsCrossed className="w-5 h-5" />
          </button>
          <div>
            <div className="text-base sm:text-lg font-bold tracking-tight leading-none">
              Zentro<span className="text-[#ffc188]">POS</span> · {title}
            </div>
            <div className="text-[11px] text-[#dce8dd] mt-1">{subtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-lg">
            {navTabs.map((t) => (
              <button
                key={t.path}
                onClick={() => navigate(t.path)}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer transition ${
                  activeRoute === t.path ? 'bg-[#ffdfb3] text-[#184f38]' : 'text-[#dce8dd] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {rightExtra}
          <button
            onClick={() => navigate('/')}
            className="md:hidden px-3 py-1.5 rounded-lg bg-[#32634e] text-[#f1f8db] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Portal
          </button>
          {onLogout && (
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock Role
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-8 py-5 sm:py-6 gc-animate-in">
        {children}
      </main>
      <DemoFooter />
    </div>
  );
}

export default function App({ trialInfo, onClientLogout }) {
  const path = useSpaPath();
  const {
    state,
    commit,
    resetDemoData,
    updateDemoControls,
    placeTableOrder,
    callWaiter,
    resolveWaiterCall,
    updateBillStatus,
  } = usePosStore();

  const {
    menu,
    bills,
    logs,
    waiterCalls = [],
    billConfig = INITIAL_BILL_CONFIG,
    demoControls = {},
  } = state;

  const [selectedManagerBillId, setSelectedManagerBillId] = useState(12);
  const [adminSubTab, setAdminSubTab] = useState('analytics');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const prevPlacedRef = useRef(bills.filter((b) => b.status === 'Placed').length);
  const prevAcceptedRef = useRef(bills.filter((b) => b.status === 'Accepted').length);
  useEffect(() => {
    const placedNow = bills.filter((b) => b.status === 'Placed').length;
    const acceptedNow = bills.filter((b) => b.status === 'Accepted').length;
    if (path === '/manager' && placedNow > prevPlacedRef.current) playAlertBeep('order');
    if (path === '/kitchen' && acceptedNow > prevAcceptedRef.current) playAlertBeep('kitchen');
    prevPlacedRef.current = placedNow;
    prevAcceptedRef.current = acceptedNow;
  }, [bills, path]);

  const handleSimulateScenario = (type) => {
    if (demoControls.readOnlyMode) {
      showToast('Read-only demo mode is enabled in Trial Controls.');
      return;
    }
    if (type === 'qr') {
      const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
      const qrOrder = {
        id: nextId,
        table: 'Table 4',
        nickname: 'Rahul',
        type: 'Dine-In',
        source: 'QR Menu',
        status: 'Placed',
        etaMinutes: 15,
        createdAt: nowTime(),
        gstEnabled: true,
        discount: 0,
        payments: [],
        items: [
          { uid: `qr-${Date.now()}-1`, menuId: 'm3', name: 'Special Village Thali', size: 'Full', price: 190, qty: 1, note: 'Extra butter' },
          { uid: `qr-${Date.now()}-2`, menuId: 'm10', name: 'Kulhad Masala Chai', size: 'Full', price: 20, qty: 2, note: '' },
        ],
      };
      commit((prev) => ({
        ...prev,
        bills: [qrOrder, ...prev.bills],
        logs: [
          { id: `l-${Date.now()}`, time: nowTime(), user: 'QR Menu', severity: 'normal', action: `Guest "Rahul" scanned Table 4 QR & placed Order #${nextId}` },
          ...prev.logs,
        ],
      }));
      setSelectedManagerBillId(nextId);
      navigate('/manager');
      showToast(`Table 4 QR Order (Rahul #${nextId}) waiting for Manager acceptance!`);
    } else if (type === 'captain') {
      const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
      const newOrder = {
        id: nextId,
        table: 'Table 5',
        nickname: 'Dine-In',
        type: 'Dine-In',
        source: 'Captain',
        status: 'Placed',
        etaMinutes: 15,
        createdAt: nowTime(),
        gstEnabled: true,
        discount: 0,
        payments: [],
        items: [
          { uid: `sim-${Date.now()}-1`, menuId: 'm1', name: 'Paneer Butter Masala', size: 'Full', price: 190, qty: 1, note: 'Medium spicy' },
          { uid: `sim-${Date.now()}-2`, menuId: 'm5', name: 'Tandoori Butter Roti', size: 'Full', price: 25, qty: 4, note: '' },
        ],
      };
      commit((prev) => ({
        ...prev,
        bills: [newOrder, ...prev.bills],
        logs: [
          { id: `l-${Date.now()}`, time: nowTime(), user: 'Captain', severity: 'normal', action: `Simulated Captain order #${nextId} (Table 5)` },
          ...prev.logs,
        ],
      }));
      setSelectedManagerBillId(nextId);
      navigate('/manager');
      showToast(`Simulated Captain Order #${nextId} — accept it at Manager Counter!`);
    } else if (type === 'takeaway') {
      const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
      const takeaway = {
        id: nextId,
        table: 'Takeaway',
        nickname: 'Token #' + nextId,
        type: 'Takeaway',
        source: 'Counter',
        status: 'Accepted',
        etaMinutes: 10,
        createdAt: nowTime(),
        gstEnabled: true,
        discount: 0,
        payments: [],
        items: [
          { uid: `sim-${Date.now()}-3`, menuId: 'm4', name: 'Veg Dum Biryani', size: 'Full', price: 150, qty: 1, note: 'Pack extra raita' },
        ],
      };
      commit((prev) => ({
        ...prev,
        bills: [takeaway, ...prev.bills],
        logs: [
          { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `Simulated Takeaway #${nextId} -> Kitchen KDS` },
          ...prev.logs,
        ],
      }));
      navigate('/kitchen');
      showToast(`Simulated Takeaway #${nextId} sent to Kitchen Display!`);
    }
  };

  let content = null;

  if (path === '/manager') {
    content = (
      <StaffLoginGate roleName="Manager" expectedUsername="manager" expectedPassword="pass123">
        {({ onLogout }) => (
          <RoleShell
            title="Manager Counter"
            subtitle="Accept Captain orders, manual bills, split/merge, Cash & UPI settlement"
            activeRoute="/manager"
            onLogout={onLogout}
            rightExtra={
              <button
                onClick={() => playAlertBeep('order')}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Sound On
              </button>
            }
          >
            <ManagerCounterView
              menu={menu}
              bills={bills}
              logs={logs}
              billConfig={billConfig}
              selectedBillId={selectedManagerBillId}
              setSelectedBillId={setSelectedManagerBillId}
              onAcceptOrder={(id) => {
                updateBillStatus(id, 'Accepted', 'Manager', `Accepted Bill #${id} -> sent to Kitchen`);
                setSelectedManagerBillId(id);
                showToast(`Accepted #${id} — sent to Kitchen!`);
              }}
              onRejectOrder={(id, reason = 'Cancelled at Counter') => {
                updateBillStatus(
                  id,
                  'Rejected',
                  'Manager',
                  `Rejected Bill #${id} (${reason})`,
                  { closeReason: reason },
                  'warning'
                );
                showToast(`Rejected order #${id} (${reason}).`);
              }}
              onAddManualItem={(billId, dish, size, price) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) => {
                    if (b.id !== billId) return b;
                    const existing = b.items.find((i) => i.menuId === dish.id && i.size === size);
                    if (existing) {
                      return {
                        ...b,
                        items: b.items.map((i) => (i.uid === existing.uid ? { ...i, qty: i.qty + 1 } : i)),
                      };
                    }
                    return {
                      ...b,
                      items: [
                        ...b.items,
                        {
                          uid: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                          menuId: dish.id,
                          name: dish.name,
                          size,
                          price,
                          qty: 1,
                          note: '',
                        },
                      ],
                    };
                  }),
                }));
              }}
              onUpdateItemQty={(billId, uid, delta) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) =>
                    b.id === billId
                      ? {
                          ...b,
                          items: b.items
                            .map((i) => (i.uid === uid ? { ...i, qty: i.qty + delta } : i))
                            .filter((i) => i.qty > 0),
                        }
                      : b
                  ),
                }));
              }}
              onCreateManualBill={(table, nickname) => {
                const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
                const newBill = {
                  id: nextId,
                  table,
                  nickname,
                  type: table === 'Takeaway' ? 'Takeaway' : 'Dine-In',
                  source: 'Manager',
                  status: 'Accepted',
                  etaMinutes: 15,
                  createdAt: nowTime(),
                  gstEnabled: true,
                  discount: 0,
                  payments: [],
                  items: [],
                };
                commit((prev) => ({
                  ...prev,
                  bills: [newBill, ...prev.bills],
                  logs: [
                    { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `Created manual bill ${formatBillTitle(newBill)}` },
                    ...prev.logs,
                  ],
                }));
                setSelectedManagerBillId(nextId);
                showToast(`Created ${formatBillTitle(newBill)}`);
              }}
              onToggleGst={(billId) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) => (b.id === billId ? { ...b, gstEnabled: !b.gstEnabled } : b)),
                }));
              }}
              onApplyDiscount={(billId, amount, reason) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) => (b.id === billId ? { ...b, discount: amount } : b)),
                  logs: [
                    { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'warning', action: `Applied ₹${amount} discount on Bill #${billId} (${reason})` },
                    ...prev.logs,
                  ],
                }));
                showToast(`Applied ₹${amount} discount.`);
              }}
              onAddPayment={(billId, mode, amount, closeAfter) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) => {
                    if (b.id !== billId) return b;
                    const payments = [...(b.payments || []), { mode, amount, time: nowTime() }];
                    return {
                      ...b,
                      payments,
                      status: closeAfter ? 'Paid' : b.status,
                      closedAt: closeAfter ? nowTime() : b.closedAt,
                    };
                  }),
                  logs: [
                    { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `${closeAfter ? 'Paid & Closed' : 'Partial Payment'} ₹${amount} (${mode}) on Bill #${billId}` },
                    ...prev.logs,
                  ],
                }));
                showToast(closeAfter ? `Bill #${billId} Paid & Closed!` : `Recorded ₹${amount} (${mode})`);
              }}
              onCancelBill={(billId, reason) => {
                updateBillStatus(billId, 'Cancelled', 'Manager', `Cancelled Bill #${billId} (${reason})`, { closeReason: reason }, 'warning');
                showToast(`Cancelled Bill #${billId}`);
              }}
              onMarkUnpaid={(billId, reason) => {
                updateBillStatus(billId, 'Unpaid', 'Manager', `Marked Bill #${billId} Unpaid/Left (${reason})`, { closeReason: reason }, 'alert');
                showToast(`Logged Bill #${billId} as Unpaid.`);
              }}
              onMoveTable={(billId, newTable) => {
                commit((prev) => ({
                  ...prev,
                  bills: prev.bills.map((b) => (b.id === billId ? { ...b, table: newTable } : b)),
                  logs: [
                    { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `Moved Bill #${billId} to ${newTable}` },
                    ...prev.logs,
                  ],
                }));
                showToast(`Moved Bill #${billId} to ${newTable}`);
              }}
              onSplitBill={(sourceId, splitItems, splitNickname) => {
                const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
                commit((prev) => {
                  const source = prev.bills.find((b) => b.id === sourceId);
                  if (!source) return prev;
                  const splitMap = new Map(splitItems.map((s) => [s.uid, s.qty]));
                  const remainingItems = source.items
                    .map((i) => {
                      const moveQty = splitMap.get(i.uid) || 0;
                      return moveQty > 0 ? { ...i, qty: i.qty - moveQty } : i;
                    })
                    .filter((i) => i.qty > 0);
                  const newBill = {
                    ...source,
                    id: nextId,
                    nickname: splitNickname,
                    createdAt: nowTime(),
                    payments: [],
                    discount: 0,
                    items: splitItems.map((i) => ({ ...i, uid: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` })),
                  };
                  return {
                    ...prev,
                    bills: [newBill, ...prev.bills.map((b) => (b.id === sourceId ? { ...b, items: remainingItems } : b))],
                    logs: [
                      { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `Split Bill #${sourceId} into new Bill #${nextId} (${splitNickname})` },
                      ...prev.logs,
                    ],
                  };
                });
                setSelectedManagerBillId(nextId);
                showToast(`Created split Bill #${nextId}`);
              }}
              onMergeBills={(targetId, otherId) => {
                commit((prev) => {
                  const other = prev.bills.find((b) => b.id === otherId);
                  if (!other) return prev;
                  return {
                    ...prev,
                    bills: prev.bills
                      .filter((b) => b.id !== otherId)
                      .map((b) => (b.id === targetId ? { ...b, items: [...b.items, ...other.items] } : b)),
                    logs: [
                      { id: `l-${Date.now()}`, time: nowTime(), user: 'Manager', severity: 'normal', action: `Merged Bill #${otherId} into Bill #${targetId}` },
                      ...prev.logs,
                    ],
                  };
                });
                showToast(`Merged #${otherId} into #${targetId}`);
              }}
            />
          </RoleShell>
        )}
      </StaffLoginGate>
    );
  } else if (path === '/kitchen') {
    content = (
      <StaffLoginGate roleName="Kitchen" expectedUsername="kitchen" expectedPassword="chef123">
        {({ onLogout }) => (
          <RoleShell title="Kitchen Display (KOT)" subtitle="Live prep queue, batch timers & instant Sold Out toggles" activeRoute="/kitchen" onLogout={onLogout}>
            <KitchenView
              bills={bills}
              menu={menu}
              onStartPreparing={(id, eta) => {
                updateBillStatus(id, 'Preparing', 'Kitchen', `Started cooking Bill #${id} (Timer: ${eta}m)`, { etaMinutes: eta, hasExtraItems: false });
                showToast(`Cooking #${id} (${eta}m timer)`);
              }}
              onMarkReady={(id) => {
                updateBillStatus(id, 'Ready', 'Kitchen', `Marked Bill #${id} Ready for Pickup`, { etaMinutes: 0, hasExtraItems: false });
                showToast(`Bill #${id} marked Ready!`);
              }}
              onToggleStock={(dishId) => {
                commit((prev) => ({
                  ...prev,
                  menu: prev.menu.map((m) => (m.id === dishId ? { ...m, stock: m.stock > 0 ? 0 : 12 } : m)),
                }));
              }}
            />
          </RoleShell>
        )}
      </StaffLoginGate>
    );
  } else if (path === '/waiter') {
    content = (
      <StaffLoginGate roleName="Waiter" expectedUsername="captain" expectedPassword="serve123">
        {({ onLogout }) => (
          <RoleShell title="Captain / Waiter App" subtitle="Tableside ordering, Ready-to-Serve alerts & service requests" activeRoute="/waiter" onLogout={onLogout}>
            <WaiterView
              bills={bills}
              menu={menu}
              waiterCalls={waiterCalls}
              onMarkServed={(id) => {
                updateBillStatus(id, 'Served', 'Waiter', `Served Bill #${id} to table`);
                showToast(`Served #${id}!`);
              }}
              onResolveCall={resolveWaiterCall}
              onPlaceManualOrder={({ table, nickname, items }) => {
                const id = placeTableOrder({ table, nickname, items, source: 'Captain' });
                showToast(`Order #${id} sent to Counter & Kitchen!`);
              }}
              onCancelBeforeCooking={(id) => {
                updateBillStatus(id, 'Cancelled', 'Captain', `Cancelled wrong order #${id} before cooking`, { closeReason: 'Wrong order (before cooking)' }, 'warning');
                showToast(`Cancelled wrong order #${id} before cooking.`);
              }}
            />
          </RoleShell>
        )}
      </StaffLoginGate>
    );
  } else if (path === '/customer') {
    content = (
      <RoleShell title="Customer QR Menu" subtitle="Scan table QR, view food photos, order by nickname & track live status" activeRoute="/customer">
        <CustomerView
          menu={menu}
          bills={bills}
          onPlaceOrder={({ existingBillId, table, nickname, items, source }) => {
            const id = placeTableOrder({ existingBillId, table, nickname, items, source });
            showToast(`Order #${id} sent! Manager will accept shortly.`);
            return id;
          }}
          onCancelBeforeCooking={(id) => {
            updateBillStatus(id, 'Cancelled', 'Customer', `Customer cancelled wrong order #${id} before cooking`, { closeReason: 'Wrong order by customer (before cooking)' }, 'warning');
            showToast(`Order #${id} cancelled before cooking.`);
          }}
          onCallWaiter={(table) => {
            callWaiter(table);
            showToast(`Waiter notified for ${table}!`);
          }}
        />
      </RoleShell>
    );
  } else if (path === '/admin') {
    content = (
      <StaffLoginGate roleName="Admin" expectedUsername="owner" expectedPassword="admin123">
        {({ onLogout }) => (
          <RoleShell
            title="Owner Admin Panel"
            subtitle="Analytics, Day Closing, Inventory, Menu & Bill Header Setup"
            activeRoute="/admin"
            onLogout={onLogout}
            rightExtra={
              <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
                <button
                  onClick={() => setAdminSubTab('analytics')}
                  className={`px-2.5 py-1 rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    adminSubTab === 'analytics' ? 'bg-white text-[#175540]' : 'text-[#dce8dd]'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" /> Analytics
                </button>
                <button
                  onClick={() => setAdminSubTab('operations')}
                  className={`px-2.5 py-1 rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    adminSubTab === 'operations' ? 'bg-white text-[#175540]' : 'text-[#dce8dd]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" /> Reports &amp; Logs
                </button>
                <button
                  onClick={() => setAdminSubTab('setup')}
                  className={`px-2.5 py-1 rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    adminSubTab === 'setup' ? 'bg-white text-[#175540]' : 'text-[#dce8dd]'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" /> Menu &amp; Bill
                </button>
              </div>
            }
          >
            {adminSubTab === 'analytics' ? (
              <AdminAnalyticsView bills={bills} menu={menu} />
            ) : adminSubTab === 'operations' ? (
              <ReportsLogsView
                bills={bills}
                menu={menu}
                logs={logs}
                billConfig={billConfig}
                onReopenPaidBill={(billId, reason) => {
                  updateBillStatus(billId, 'Served', 'Admin', `Reopened Paid Bill #${billId} (${reason})`, { payments: [], closeReason: `Reopened: ${reason}` }, 'alert');
                  showToast(`Bill #${billId} reopened.`);
                }}
                onRestockItem={(id, qty) => {
                  commit((prev) => ({
                    ...prev,
                    menu: prev.menu.map((m) => (m.id === id ? { ...m, stock: m.stock + qty } : m)),
                  }));
                  showToast(`Restocked +${qty} plates!`);
                }}
                onOpenManagerBill={(billId) => {
                  setSelectedManagerBillId(billId);
                  navigate('/manager');
                }}
              />
            ) : (
              <OwnerSetupView
                menu={menu}
                billConfig={billConfig}
                onUpdateBillConfig={(patch) => {
                  commit((prev) => ({
                    ...prev,
                    billConfig: { ...(prev.billConfig || INITIAL_BILL_CONFIG), ...patch },
                  }));
                }}
                onAddDish={({ name, category, isVeg, priceFull, priceHalf, stock, image }) => {
                  const newDish = { id: `m-${Date.now()}`, name, category, image, isVeg, priceFull, priceHalf, stock, minStock: 4 };
                  commit((prev) => ({
                    ...prev,
                    menu: [newDish, ...prev.menu],
                    logs: [{ id: `l-${Date.now()}`, time: nowTime(), user: 'Admin', severity: 'normal', action: `Added dish "${name}" (₹${priceFull})` }, ...prev.logs],
                  }));
                  showToast(`Added "${name}" to live menu!`);
                }}
                onUpdateDishPrice={(dishId, newPrice) => {
                  commit((prev) => ({
                    ...prev,
                    menu: prev.menu.map((m) => (m.id === dishId ? { ...m, priceFull: newPrice } : m)),
                  }));
                }}
                onDeleteDish={(dishId) => {
                  commit((prev) => ({
                    ...prev,
                    menu: prev.menu.filter((m) => m.id !== dishId),
                  }));
                  showToast('Removed dish from menu.');
                }}
              />
            )}
          </RoleShell>
        )}
      </StaffLoginGate>
    );
  } else {
    content = (
      <PortalView
        bills={bills}
        trialInfo={trialInfo}
        demoControls={demoControls}
        onClientLogout={onClientLogout}
        onResetDemo={() => {
          resetDemoData();
          showToast('Demo data reset to fresh state!');
        }}
        onSimulateScenario={handleSimulateScenario}
      />
    );
  }

  return (
    <>
      {content}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#173f30] text-white px-5 py-2.5 rounded-xl shadow-xl text-sm font-semibold flex items-center gap-2 gc-pop-in">
          <CheckCircle2 className="w-4 h-4 text-[#bdde7f]" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
