import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    console.log('[ATTENDANT] Fetching conversations...');
    const conversations = db.prepare(`
      SELECT 
        c.id,
        c.phone,
        c.name,
        c.status,
        c.updated_at,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY timestamp DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count
      FROM conversations c
      ORDER BY c.updated_at DESC
    `).all();

    console.log(`[ATTENDANT] Found ${conversations.length} conversations`);
    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
