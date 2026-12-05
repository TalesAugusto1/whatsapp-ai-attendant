import { describe, it, expect, beforeEach, vi } from 'vitest';
import { processMessage } from '../bot';
import db from '../db';

vi.mock('../db', () => {
  const mockPrepare = vi.fn(() => ({
    get: vi.fn(() => null),
    all: vi.fn(() => []),
    run: vi.fn(),
  }));
  
  const mockDb = {
    prepare: mockPrepare,
    exec: vi.fn(),
  };
  return { default: mockDb };
});

describe('Bot Message Processing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('FAQ Keyword Matching', () => {
    it('should respond to schedule request with name prompt', async () => {
      const response = await processMessage(1, 'Quero agendar uma consulta');
      expect(response).toContain('nome completo');
      expect(response).toContain('📅');
    });

    it('should respond to working hours question', async () => {
      const response = await processMessage(1, 'Qual o horário de funcionamento?');
      expect(response).toContain('segunda a sexta');
      expect(response).toContain('8h às 18h');
    });

    it('should respond to address question', async () => {
      const response = await processMessage(1, 'Qual o endereço?');
      expect(response).toContain('Rua das Flores');
      expect(response).toContain('📍');
    });

    it('should respond to price question', async () => {
      const response = await processMessage(1, 'Quanto custa uma consulta?');
      expect(response).toContain('R$');
      expect(response).toContain('Consulta');
    });

    it('should transfer to human attendant when requested', async () => {
      const updateStmt = { run: vi.fn() };
      vi.mocked(db.prepare).mockReturnValue(updateStmt as never);
      
      const response = await processMessage(1, 'Quero falar com um atendente');
      expect(response).toContain('atendente humano');
      expect(updateStmt.run).toHaveBeenCalledWith('waiting', expect.any(Number), 1);
    });
  });

  describe('Payment and Service Info', () => {
    it('should respond to payment methods question', async () => {
      const response = await processMessage(1, 'Quais formas de pagamento?');
      expect(response).toContain('PIX');
      expect(response).toContain('💳');
    });

    it('should respond to insurance question', async () => {
      const response = await processMessage(1, 'Quais convênios vocês aceitam?');
      expect(response).toContain('Unimed');
      expect(response).toContain('🏥');
    });

    it('should respond to parking question', async () => {
      const response = await processMessage(1, 'Tem estacionamento?');
      expect(response).toContain('estacionamento');
      expect(response).toContain('🅿️');
    });
  });
});
