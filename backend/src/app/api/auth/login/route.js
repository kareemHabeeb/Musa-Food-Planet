import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function POST(request) {
  try {
    const { phone, password } = await request.json();
    const cleanPhone = (phone || '').replace(/[\s-]/g, '');

    const db = readDb();
    const student = db.students.find((s) => s.phone === cleanPhone && s.password === password);
    if (!student) {
      return NextResponse.json({ error: 'Invalid phone number or password.' }, { status: 401 });
    }

    const { password: _, ...safeStudent } = student;
    return NextResponse.json({ student: safeStudent });
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
