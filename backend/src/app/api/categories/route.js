import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ categories: db.categories });
}

export async function POST(request) {
  const { name } = await request.json();
  const db = readDb();
  const trimmed = (name || '').trim();
  if (!trimmed) return NextResponse.json({ error: 'Name required' }, { status: 400 });
  if (!db.categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
    db.categories.push({ id: `cat-${Date.now()}`, name: trimmed, order: db.categories.length + 1 });
    writeDb(db);
  }
  return NextResponse.json({ categories: db.categories }, { status: 201 });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const db = readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  writeDb(db);
  return NextResponse.json({ categories: db.categories });
}
