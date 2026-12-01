import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ menuItems: db.menuItems });
}

export async function POST(request) {
  const data = await request.json();
  const db = readDb();
  const now = new Date().toISOString();
  const newFood = { ...data, id: `food-${Date.now()}`, createdAt: now, updatedAt: now };
  db.menuItems.unshift(newFood);
  writeDb(db);
  return NextResponse.json({ food: newFood }, { status: 201 });
}

export async function PUT(request) {
  const { id, ...updates } = await request.json();
  const db = readDb();
  const now = new Date().toISOString();
  db.menuItems = db.menuItems.map((item) =>
    item.id === id ? { ...item, ...updates, updatedAt: now } : item
  );
  writeDb(db);
  return NextResponse.json({ menuItems: db.menuItems });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const db = readDb();
  db.menuItems = db.menuItems.filter((item) => item.id !== id);
  writeDb(db);
  return NextResponse.json({ menuItems: db.menuItems });
}
