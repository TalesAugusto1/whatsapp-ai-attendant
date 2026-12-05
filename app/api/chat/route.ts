import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { processMessage } from '@/lib/bot';

export async function POST(req: NextRequest) {
  try {
    const { phone, message } = await req.json();

    if (!phone || !message) {
      return NextResponse.json({ error: 'Phone and message are required' }, { status: 400 });
    }

    let conversation = db.prepare('SELECT * FROM conversations WHERE phone = ?').get(phone) as 
      { id: number; phone: string; name: string | null; status: string } | undefined;

    if (!conversation) {
      const insertConv = db.prepare('INSERT INTO conversations (phone, status) VALUES (?, ?)');
      const result = insertConv.run(phone, 'bot');
      conversation = { id: Number(result.lastInsertRowid), phone, name: null, status: 'bot' };
    }

    const insertMsg = db.prepare('INSERT INTO messages (conversation_id, sender, content) VALUES (?, ?, ?)');
    insertMsg.run(conversation.id, 'user', message);

    const updateConv = db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?');
    updateConv.run(Math.floor(Date.now() / 1000), conversation.id);

    const botResponse = await processMessage(conversation.id, message);

    insertMsg.run(conversation.id, 'bot', botResponse);

    return NextResponse.json({ 
      response: botResponse,
      conversationId: conversation.id 
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');

    if (!phone) {
      return NextResponse.json({ error: 'Phone is required' }, { status: 400 });
    }

    const conversation = db.prepare('SELECT * FROM conversations WHERE phone = ?').get(phone) as
      { id: number } | undefined;

    if (!conversation) {
      return NextResponse.json({ messages: [] });
    }

    const messages = db.prepare(`
      SELECT sender, content, timestamp 
      FROM messages 
      WHERE conversation_id = ? 
      ORDER BY timestamp ASC
    `).all(conversation.id);

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
