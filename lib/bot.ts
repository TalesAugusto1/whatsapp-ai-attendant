import db from './db';

export interface Message {
  sender: 'user' | 'bot';
  content: string;
  timestamp: number;
}

export interface ConversationContext {
  conversationId: number;
  awaitingResponse?: 'name' | 'service' | 'slot_selection';
  bookingData?: {
    name?: string;
    service?: string;
    date?: string;
    time?: string;
  };
}

const contexts = new Map<number, ConversationContext>();

const services = [
  'Consulta',
  'Limpeza',
  'Clareamento',
  'Extração',
  'Tratamento de Canal',
  'Aparelho Ortodôntico',
];

const availableSlots = [
  { date: '2026-12-08', time: '09:00' },
  { date: '2026-12-08', time: '14:00' },
  { date: '2026-12-09', time: '10:00' },
  { date: '2026-12-09', time: '15:00' },
  { date: '2026-12-10', time: '11:00' },
  { date: '2026-12-10', time: '16:00' },
];

function findAnswer(question: string): string | null {
  const stmt = db.prepare('SELECT answer FROM knowledge_base WHERE LOWER(question) LIKE LOWER(?)');
  const result = stmt.get(`%${question}%`) as { answer: string } | undefined;
  return result?.answer || null;
}

function keywordMatch(message: string): string | null {
  const lower = message.toLowerCase();
  
  if (lower.includes('horário') || lower.includes('horario') || lower.includes('funciona') || lower.includes('abre')) {
    return 'Estamos abertos de segunda a sexta das 8h às 18h, e aos sábados das 9h às 13h. 🕐';
  }
  
  if (lower.includes('endereço') || lower.includes('endereco') || lower.includes('localização') || lower.includes('onde fica')) {
    return 'Ficamos na Rua das Flores, 123 - Centro, São Paulo - SP, CEP 01234-567 📍';
  }
  
  if (lower.includes('preço') || lower.includes('preco') || lower.includes('valor') || lower.includes('quanto custa')) {
    return 'Nossos principais serviços:\n• Consulta: R$ 150,00\n• Limpeza: R$ 200,00\n• Clareamento: R$ 800,00\n• Extração: R$ 180,00\n• Canal: R$ 650,00 💰';
  }
  
  if (lower.includes('convênio') || lower.includes('convenio') || lower.includes('plano')) {
    return 'Aceitamos os convênios: Unimed, Bradesco Saúde, SulAmérica e Amil. 🏥';
  }
  
  if (lower.includes('pagamento') || lower.includes('cartão') || lower.includes('cartao') || lower.includes('pix')) {
    return 'Aceitamos dinheiro, PIX, cartão de débito e crédito (até 6x sem juros). 💳';
  }
  
  if (lower.includes('estacionamento')) {
    return 'Sim, temos convênio com o estacionamento ao lado. Validamos 2 horas. 🅿️';
  }
  
  return null;
}

async function callOpenAI(message: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const knowledgeStmt = db.prepare('SELECT question, answer FROM knowledge_base');
    const knowledge = knowledgeStmt.all() as Array<{ question: string; answer: string }>;
    
    const context = knowledge.map(k => `P: ${k.question}\nR: ${k.answer}`).join('\n\n');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Você é um assistente virtual da Clínica Sorriso Demo, uma clínica odontológica. Responda de forma amigável e objetiva em português brasileiro. Use as informações da base de conhecimento quando disponível:\n\n${context}\n\nSe não souber a resposta, sugira que a pessoa fale com um atendente humano.`
          },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.choices[0]?.message?.content || null;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return null;
  }
}

function isQuestion(message: string): boolean {
  const lower = message.toLowerCase().trim();
  return lower.includes('?') || 
         lower.startsWith('qual') || 
         lower.startsWith('quanto') || 
         lower.startsWith('onde') || 
         lower.startsWith('como') || 
         lower.startsWith('quando') || 
         lower.includes('horário') || 
         lower.includes('horario') || 
         lower.includes('preço') || 
         lower.includes('preco') || 
         lower.includes('valor') || 
         lower.includes('custa') || 
         lower.includes('endereço') || 
         lower.includes('endereco') || 
         lower.includes('convênio') || 
         lower.includes('convenio') || 
         lower.includes('pagamento');
}

function isValidName(name: string): boolean {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 100) return false;
  if (isQuestion(name)) return false;
  if (/^\d+$/.test(trimmed)) return false;
  if (trimmed.split(' ').length < 2) {
    const words = ['sim', 'nao', 'não', 'ok', 'oi', 'olá', 'ola'];
    if (words.includes(trimmed.toLowerCase())) return false;
  }
  return true;
}

export async function processMessage(conversationId: number, message: string): Promise<string> {
  let context = contexts.get(conversationId);
  
  if (!context) {
    context = { conversationId };
    contexts.set(conversationId, context);
  }

  const lower = message.toLowerCase();

  if (lower.includes('humano') || lower.includes('atendente') || lower.includes('pessoa') || lower.includes('falar com alguém')) {
    const updateStmt = db.prepare('UPDATE conversations SET status = ?, updated_at = ? WHERE id = ?');
    updateStmt.run('waiting', Math.floor(Date.now() / 1000), conversationId);
    contexts.delete(conversationId);
    return 'Vou transferir você para um atendente humano. Aguarde um momento! 👨‍⚕️';
  }

  const faqAnswer = keywordMatch(message) || findAnswer(message);
  
  if (faqAnswer && context.awaitingResponse) {
    const currentStep = context.awaitingResponse;
    const repeatPrompt = currentStep === 'name' 
      ? '\n\nAgora, qual é o seu nome completo?' 
      : currentStep === 'service'
      ? `\n\nQual serviço você deseja agendar?\n\n${services.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
      : `\n\nEscolha um horário:\n\n${availableSlots.map((slot, i) => `${i + 1}. ${formatDate(slot.date)} às ${slot.time}`).join('\n')}`;
    
    return faqAnswer + repeatPrompt;
  }

  if (context.awaitingResponse === 'name') {
    if (!isValidName(message)) {
      return 'Por favor, me diga seu nome completo (ex: Maria Silva, João Santos).';
    }
    context.bookingData = { name: message };
    context.awaitingResponse = 'service';
    return `Prazer, ${message}! 😊\n\nQual serviço você deseja agendar?\n\n${services.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nDigite o número ou o nome do serviço.`;
  }

  if (context.awaitingResponse === 'service') {
    let selectedService = '';
    const num = parseInt(message);
    
    if (num >= 1 && num <= services.length) {
      selectedService = services[num - 1];
    } else {
      const match = services.find(s => lower.includes(s.toLowerCase()));
      if (match) selectedService = match;
    }

    if (!selectedService) {
      return 'Desculpe, não entendi. Digite o número (1-6) ou o nome do serviço.';
    }

    context.bookingData!.service = selectedService;
    context.awaitingResponse = 'slot_selection';
    
    return `Perfeito! ${selectedService} 👍\n\nEscolha um horário disponível:\n\n${availableSlots.map((slot, i) => 
      `${i + 1}. ${formatDate(slot.date)} às ${slot.time}`
    ).join('\n')}\n\nDigite o número do horário.`;
  }

  if (context.awaitingResponse === 'slot_selection') {
    const num = parseInt(message);
    
    if (num < 1 || num > availableSlots.length) {
      return 'Por favor, escolha um número válido da lista de horários.';
    }

    const slot = availableSlots[num - 1];
    context.bookingData!.date = slot.date;
    context.bookingData!.time = slot.time;

    const insertBooking = db.prepare(`
      INSERT INTO bookings (conversation_id, name, service, date, time, status)
      VALUES (?, ?, ?, ?, ?, 'confirmed')
    `);
    insertBooking.run(
      conversationId,
      context.bookingData!.name,
      context.bookingData!.service,
      context.bookingData!.date,
      context.bookingData!.time
    );

    const confirmation = `✅ Agendamento confirmado!\n\n📋 *Detalhes:*\nNome: ${context.bookingData!.name}\nServiço: ${context.bookingData!.service}\nData: ${formatDate(slot.date)}\nHorário: ${slot.time}\n\nEnviaremos um lembrete 1 dia antes. Até lá! 😊`;

    const updateConv = db.prepare('UPDATE conversations SET name = ? WHERE id = ?');
    updateConv.run(context.bookingData!.name, conversationId);

    contexts.delete(conversationId);
    
    setTimeout(() => {
      const bookingDate = new Date(context.bookingData!.date + 'T00:00:00');
      const formattedDate = bookingDate.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
      
      const reminderMsg = `🔔 *Lembrete de Consulta*\n\nOlá ${context.bookingData!.name}! Sua consulta de ${context.bookingData!.service} está agendada para ${formattedDate} às ${context.bookingData!.time}.\n\nNos vemos em breve! 🦷`;
      
      const insertMsg = db.prepare('INSERT INTO messages (conversation_id, sender, content) VALUES (?, ?, ?)');
      insertMsg.run(conversationId, 'bot', reminderMsg);
    }, 3000);

    return confirmation;
  }

  if (lower.includes('agendar') || lower.includes('marcar')) {
    context.awaitingResponse = 'name';
    return 'Ótimo! Vou agendar para você. 📅\n\nPrimeiro, qual é o seu nome completo?';
  }

  let answer = faqAnswer;
  
  if (!answer) {
    answer = await callOpenAI(message);
  }

  if (!answer) {
    return 'Desculpe, não entendi sua pergunta. Posso te ajudar com:\n\n• Horários de funcionamento\n• Endereço e localização\n• Preços e serviços\n• Convênios aceitos\n• Agendar consulta\n\nOu digite "falar com atendente" para falar com uma pessoa real. 😊';
  }

  return answer;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const day = days[date.getDay()];
  const formatted = date.toLocaleDateString('pt-BR');
  return `${day}, ${formatted}`;
}
