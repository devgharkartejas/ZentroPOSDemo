import { useState } from 'react';
import {
  INITIAL_BILL_CONFIG,
  INITIAL_BILLS,
  INITIAL_LOGS,
  INITIAL_MENU,
} from '../data/posData';
import { formatBillTitle, nowTime } from '../utils/billUtils';

const STORAGE_KEY = 'dineone_pos_demo_v2';

export const DEFAULT_DEMO_CONTROLS = {
  allowPrint: true,
  allowExport: true,
  readOnlyMode: false,
  maxActiveBills: 25,
  outletPreset: 'Fine Dining',
  showTrialBanner: true,
  customNote: '',
};

const buildInitialState = () => ({
  menu: INITIAL_MENU,
  bills: INITIAL_BILLS,
  logs: INITIAL_LOGS,
  waiterCalls: [],
  billConfig: INITIAL_BILL_CONFIG,
  demoControls: DEFAULT_DEMO_CONTROLS,
});

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...buildInitialState(),
        ...parsed,
        demoControls: { ...DEFAULT_DEMO_CONTROLS, ...(parsed.demoControls || {}) },
      };
    }
  } catch {
    // Ignore storage errors
  }
  return buildInitialState();
};

export function usePosStore() {
  const [state, setState] = useState(loadState);

  const commit = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const resetDemoData = () => {
    const fresh = buildInitialState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    setState(fresh);
  };

  const updateDemoControls = (patch) => {
    commit((prev) => ({
      ...prev,
      demoControls: { ...(prev.demoControls || DEFAULT_DEMO_CONTROLS), ...patch },
    }));
  };

  const placeTableOrder = ({ existingBillId, table, nickname, items, source = 'Captain' }) => {
    let createdId = existingBillId;
    commit((prev) => {
      if (existingBillId) {
        const target = prev.bills.find((b) => b.id === existingBillId);
        const bills = prev.bills.map((b) => {
          if (b.id !== existingBillId) return b;
          const taggedNew = items.map((i) => ({ ...i, isNewBatch: true }));
          const nextStatus = b.status === 'Served' || b.status === 'Ready' ? 'Accepted' : b.status;
          return {
            ...b,
            status: nextStatus,
            hasExtraItems: true,
            newBatchEta: 15,
            items: [...b.items, ...taggedNew],
          };
        });
        const logs = [
          {
            id: `l-${Date.now()}`,
            time: nowTime(),
            user: source,
            severity: 'normal',
            action: `Added ${items.length} extra item(s) to ${formatBillTitle(target)}`,
          },
          ...prev.logs,
        ];
        return { ...prev, bills, logs };
      }

      const nextId = Math.max(0, ...prev.bills.map((b) => b.id)) + 1;
      createdId = nextId;
      const newBill = {
        id: nextId,
        table,
        nickname,
        type: table === 'Takeaway' ? 'Takeaway' : 'Dine-In',
        source,
        status: 'Placed',
        etaMinutes: 15,
        createdAt: nowTime(),
        gstEnabled: true,
        discount: 0,
        payments: [],
        items,
      };
      return {
        ...prev,
        bills: [newBill, ...prev.bills],
        logs: [
          {
            id: `l-${Date.now()}`,
            time: nowTime(),
            user: source,
            severity: 'normal',
            action: `Placed new ${source} order ${formatBillTitle(newBill)}`,
          },
          ...prev.logs,
        ],
      };
    });
    return createdId;
  };

  const callWaiter = (table) => {
    commit((prev) => ({
      ...prev,
      waiterCalls: [
        { id: `wc-${Date.now()}`, table, time: nowTime(), done: false },
        ...(prev.waiterCalls || []),
      ],
      logs: [
        { id: `l-${Date.now()}`, time: nowTime(), user: 'Floor', severity: 'normal', action: `Service requested at ${table}` },
        ...prev.logs,
      ],
    }));
  };

  const resolveWaiterCall = (callId) => {
    commit((prev) => ({
      ...prev,
      waiterCalls: (prev.waiterCalls || []).filter((c) => c.id !== callId),
    }));
  };

  const updateBillStatus = (billId, status, user, logMsg, extra = {}, severity = 'normal') => {
    commit((prev) => {
      const target = prev.bills.find((b) => b.id === billId);
      let nextMenu = prev.menu;
      if (status === 'Served' && target && target.status !== 'Served') {
        nextMenu = prev.menu.map((dish) => {
          const qty = target.items.filter((i) => i.menuId === dish.id).reduce((s, i) => s + i.qty, 0);
          return qty > 0 ? { ...dish, stock: Math.max(0, dish.stock - qty) } : dish;
        });
      }
      return {
        ...prev,
        menu: nextMenu,
        bills: prev.bills.map((b) => (b.id === billId ? { ...b, status, ...extra } : b)),
        logs: [
          {
            id: `l-${Date.now()}`,
            time: nowTime(),
            user,
            severity,
            action: logMsg || `${formatBillTitle(target)} -> ${status}`,
          },
          ...prev.logs,
        ],
      };
    });
  };

  return {
    state,
    commit,
    resetDemoData,
    updateDemoControls,
    placeTableOrder,
    callWaiter,
    resolveWaiterCall,
    updateBillStatus,
  };
}
