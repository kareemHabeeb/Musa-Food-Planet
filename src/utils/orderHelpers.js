export const PICKUP_WORKFLOW = [
  'Order Placed',
  'Order Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Completed',
];

export const DELIVERY_WORKFLOW = [
  'Order Placed',
  'Order Confirmed',
  'Preparing',
  'Out for Delivery',
  'Completed',
];

export function getAllowedNextStatuses(currentStatus, fulfilmentMethod) {
  if (currentStatus === 'Completed' || currentStatus === 'Cancelled') {
    return [];
  }
  const workflow = fulfilmentMethod === 'delivery' ? DELIVERY_WORKFLOW : PICKUP_WORKFLOW;
  const idx = workflow.indexOf(currentStatus);
  if (idx === -1) return ['Cancelled'];

  const next = [];
  if (idx + 1 < workflow.length) {
    next.push(workflow[idx + 1]);
  }
  next.push('Cancelled');
  return next;
}

export function generateOrderId() {
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateOrderReference() {
  const random = Math.floor(1000 + Math.random() * 9000);
  const suffix = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return `MFP-${random}${suffix}`;
}

export function generatePaymentReference() {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `DEMO-PAY-${ts}-${rand}`;
}

export function calculateReports(orders, payments) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfToday - now.getDay() * 86400000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  let ordersToday = 0;
  let ordersThisWeek = 0;
  let ordersThisMonth = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let pendingOrders = 0;
  let totalOrderValue = 0;
  let paidRevenue = 0;
  let simulatedOnlineRevenue = 0;
  let cashPaidRevenue = 0;
  let unpaidCashValue = 0;
  let pickupCount = 0;
  let deliveryCount = 0;

  const itemSalesMap = {};
  const categorySalesMap = {};
  const dailyMap = {};

  orders.forEach((order) => {
    const createdMs = new Date(order.createdAt).getTime();
    if (createdMs >= startOfToday) ordersToday++;
    if (createdMs >= startOfWeek) ordersThisWeek++;
    if (createdMs >= startOfMonth) ordersThisMonth++;

    if (order.orderStatus === 'Completed') completedOrders++;
    else if (order.orderStatus === 'Cancelled') cancelledOrders++;
    else pendingOrders++;

    if (order.fulfilmentMethod === 'pickup') pickupCount++;
    else deliveryCount++;

    if (order.orderStatus !== 'Cancelled') {
      totalOrderValue += order.total;

      if (order.paymentStatus === 'Paid (Demo)' || order.paymentStatus === 'Paid') {
        paidRevenue += order.total;
        if (order.paymentMethod === 'Online (Demo)') {
          simulatedOnlineRevenue += order.total;
        } else {
          cashPaidRevenue += order.total;
        }
      } else {
        unpaidCashValue += order.total;
      }

      // Item & Category breakdown (non-cancelled orders)
      order.items.forEach((item) => {
        const key = item.size ? `${item.name} (${item.size})` : item.name;
        if (!itemSalesMap[key]) {
          itemSalesMap[key] = { name: key, quantity: 0, revenue: 0 };
        }
        itemSalesMap[key].quantity += item.quantity;
        itemSalesMap[key].revenue += item.subtotal;

        const cat = item.category || 'Other';
        if (!categorySalesMap[cat]) {
          categorySalesMap[cat] = { name: cat, quantity: 0, revenue: 0 };
        }
        categorySalesMap[cat].quantity += item.quantity;
        categorySalesMap[cat].revenue += item.subtotal;
      });
    }

    const dayKey = new Date(order.createdAt).toLocaleDateString('en-NG', {
      month: 'short',
      day: 'numeric',
    });
    if (!dailyMap[dayKey]) {
      dailyMap[dayKey] = { date: dayKey, orders: 0, paidRevenue: 0 };
    }
    dailyMap[dayKey].orders += 1;
    if (
      order.orderStatus !== 'Cancelled' &&
      (order.paymentStatus === 'Paid (Demo)' || order.paymentStatus === 'Paid')
    ) {
      dailyMap[dayKey].paidRevenue += order.total;
    }
  });

  const bestSellingItems = Object.values(itemSalesMap).sort((a, b) => b.quantity - a.quantity);
  const categorySales = Object.values(categorySalesMap).sort((a, b) => b.revenue - a.revenue);
  const dailySummaries = Object.values(dailyMap);

  return {
    totalOrders: orders.length,
    ordersToday,
    ordersThisWeek,
    ordersThisMonth,
    completedOrders,
    cancelledOrders,
    pendingOrders,
    totalOrderValue,
    paidRevenue,
    simulatedOnlineRevenue,
    cashPaidRevenue,
    unpaidCashValue,
    pickupCount,
    deliveryCount,
    bestSellingItems,
    categorySales,
    dailySummaries,
    totalPaymentRecords: payments.length,
  };
}
