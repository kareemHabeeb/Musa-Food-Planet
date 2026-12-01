import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ orders: db.orders });
}

export async function POST(request) {
  const { order, payment } = await request.json();
  const db = readDb();
  db.orders.unshift(order);
  db.payments.unshift(payment);
  writeDb(db);
  return NextResponse.json({ order, payment }, { status: 201 });
}

export async function PATCH(request) {
  const { orderId, newStatus, note, markCashPaid } = await request.json();
  const db = readDb();
  const nowIso = new Date().toISOString();

  if (markCashPaid) {
    db.orders = db.orders.map((o) =>
      o.id === orderId ? { ...o, paymentStatus: 'Paid', updatedAt: nowIso } : o
    );
    db.payments = db.payments.map((p) =>
      p.orderId === orderId ? { ...p, status: 'Paid', confirmedAt: nowIso } : p
    );
  } else if (newStatus) {
    db.orders = db.orders.map((o) => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        orderStatus: newStatus,
        updatedAt: nowIso,
        statusHistory: [
          ...o.statusHistory,
          {
            previousStatus: o.orderStatus,
            newStatus,
            timestamp: nowIso,
            note: note || `Status updated to ${newStatus}`,
          },
        ],
      };
    });
  }

  writeDb(db);
  return NextResponse.json({ orders: db.orders, payments: db.payments });
}
