import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'whatsapp-demo.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    name TEXT,
    status TEXT DEFAULT 'bot',
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    sender TEXT NOT NULL,
    content TEXT NOT NULL,
    timestamp INTEGER DEFAULT (strftime('%s', 'now')),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    service TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT DEFAULT 'confirmed',
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );

  CREATE TABLE IF NOT EXISTS knowledge_base (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT
  );
`);

const checkKnowledge = db.prepare('SELECT COUNT(*) as count FROM knowledge_base').get() as { count: number };

if (checkKnowledge.count === 0) {
  const insertKnowledge = db.prepare(`
    INSERT INTO knowledge_base (question, answer, category) VALUES (?, ?, ?)
  `);

  const knowledge = [
    ['Qual o horário de funcionamento?', 'Estamos abertos de segunda a sexta das 8h às 18h, e aos sábados das 9h às 13h.', 'horario'],
    ['Qual o endereço da clínica?', 'Ficamos na Rua das Flores, 123 - Centro, São Paulo - SP, CEP 01234-567', 'endereco'],
    ['Quais os preços dos serviços?', 'Consulta: R$ 150,00 | Limpeza: R$ 200,00 | Clareamento: R$ 800,00 | Extração: R$ 180,00', 'precos'],
    ['Aceitam qual convênio?', 'Aceitamos os convênios: Unimed, Bradesco Saúde, SulAmérica e Amil.', 'convenio'],
    ['Quais as formas de pagamento?', 'Aceitamos dinheiro, PIX, cartão de débito e crédito (até 6x sem juros).', 'pagamento'],
    ['Como agendar uma consulta?', 'Você pode agendar diretamente comigo! Me diga seu nome e qual serviço deseja.', 'agendamento'],
    ['Fazem canal?', 'Sim, realizamos tratamento de canal. O valor é R$ 650,00 e geralmente são necessárias 2 a 3 sessões.', 'servicos'],
    ['Tem estacionamento?', 'Sim, temos convênio com o estacionamento ao lado da clínica. Validamos 2 horas.', 'estrutura'],
  ];

  knowledge.forEach(([q, a, c]) => insertKnowledge.run(q, a, c));
}

export default db;
