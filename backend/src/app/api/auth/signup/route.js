import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function POST(request) {
  try {
    const { name, phone, password, location } = await request.json();
    const cleanPhone = (phone || '').replace(/[\s-]/g, '');

    if (!name?.trim() || !cleanPhone || !password) {
      return NextResponse.json({ error: 'Name, phone, and password are required.' }, { status: 400 });
    }

    const db = readDb();
    const exists = db.students.find((s) => s.phone === cleanPhone);
    if (exists) {
      return NextResponse.json({ error: 'A student account with this phone number already exists.' }, { status: 409 });
    }

    const newStudent = {
      id: `stu-${Date.now()}`,
      name: name.trim(),
      phone: cleanPhone,
      password, // Demo only
      location: (location || '').trim(),
      createdAt: new Date().toISOString(),
    };

    db.students.push(newStudent);
    writeDb(db);

    const { password: _, ...safeStudent } = newStudent;
    return NextResponse.json({ student: safeStudent }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create student account.' }, { status: 500 });
  }
}
