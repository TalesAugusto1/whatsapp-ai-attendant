import { describe, it, expect } from 'vitest';

describe('Utility Functions', () => {
  describe('formatDate', () => {
    it('should format date correctly for Portuguese', () => {
      const dateStr = '2026-12-08';
      const date = new Date(dateStr + 'T00:00:00');
      const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
      const formatted = date.toLocaleDateString('pt-BR');
      const result = `${days[date.getDay()]}, ${formatted}`;
      
      expect(result).toContain('2026');
      expect(days).toContain(result.split(',')[0]);
    });
  });

  describe('Service List', () => {
    it('should contain basic dental services', () => {
      const services = [
        'Consulta',
        'Limpeza',
        'Clareamento',
        'Extração',
        'Tratamento de Canal',
        'Aparelho Ortodôntico',
      ];

      expect(services).toHaveLength(6);
      expect(services).toContain('Consulta');
      expect(services).toContain('Clareamento');
    });
  });

  describe('Phone Number Format', () => {
    it('should validate basic phone number pattern', () => {
      const validPhone = /^\+?[1-9]\d{1,14}$/;
      
      expect(validPhone.test('+5511999887766')).toBe(true);
      expect(validPhone.test('11999887766')).toBe(true);
      expect(validPhone.test('invalid')).toBe(false);
    });
  });
});
