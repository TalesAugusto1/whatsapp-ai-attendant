import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const bookings = db.prepare(`
      SELECT 
        b.id,
        b.name,
        b.service,
        b.date,
        b.time,
        b.status,
        b.created_at,
        c.phone
      FROM bookings b
      JOIN conversations c ON b.conversation_id = c.id
      ORDER BY b.date ASC, b.time ASC
    `).all();

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
