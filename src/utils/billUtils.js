export function calcBillTotals(bill) {
  const subtotal = bill.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const gst = bill.gstEnabled ? Math.round(subtotal * 0.05) : 0;
  const discount = bill.discount || 0;
  const total = Math.max(0, subtotal + gst - discount);
  const paid = (bill.payments || []).reduce((sum, p) => sum + p.amount, 0);
  const due = Math.max(0, total - paid);
  return { subtotal, gst, discount, total, paid, due };
}

export function formatBillTitle(bill) {
  if (!bill) return '';
  return `${bill.table} – ${bill.nickname} #${bill.id}`;
}

export function isActiveStatus(status) {
  return ['Placed', 'Accepted', 'Preparing', 'Ready', 'Served'].includes(status);
}

export function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
