import { NextResponse } from 'next/server';
import { DEMO_ADMIN_CREDENTIALS } from '../../../../../../src/data/initialSettings.js';

export async function POST(request) {
  try {
    const { username, password } = await request.json();
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (
      cleanUser === DEMO_ADMIN_CREDENTIALS.username.toLowerCase() &&
      cleanPass === DEMO_ADMIN_CREDENTIALS.password
    ) {
      return NextResponse.json({ authenticated: true, role: 'admin' });
    }
    return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Admin login failed.' }, { status: 500 });
  }
}
