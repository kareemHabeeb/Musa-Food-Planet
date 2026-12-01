import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PUT(request) {
  const updates = await request.json();
  const db = readDb();
  db.settings = { ...db.settings, ...updates };
  writeDb(db);
  return NextResponse.json({ settings: db.settings });
}
