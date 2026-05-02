import { chatInputSchema } from '../../app/lib/validation';

describe('validation schema', () => {
  it('validates a correct chat input', () => {
    const input = {
      message: 'Hello Assistant',
      history: [
        { role: 'user', parts: [{ text: 'Hi' }] },
        { role: 'model', parts: [{ text: 'Hello' }] }
      ]
    };
    const result = chatInputSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it('fails on empty message', () => {
    const input = { message: '   ' };
    const result = chatInputSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Message cannot be empty');
    }
  });

  it('fails on too long message', () => {
    const input = { message: 'a'.repeat(501) };
    const result = chatInputSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Message is too long (max 500 chars)');
    }
  });

  it('validates without history', () => {
    const input = { message: 'Hello' };
    const result = chatInputSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it('fails on invalid history role', () => {
    const input = {
      message: 'Hello',
      history: [{ role: 'admin', parts: [{ text: 'error' }] }]
    };
    const result = chatInputSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
