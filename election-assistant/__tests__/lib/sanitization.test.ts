import { sanitizeContent } from '../../app/lib/sanitization';

describe('sanitization utility', () => {
  it('strips HTML tags completely', () => {
    const input = '<div>Hello <script>alert("xss")</script><span>World</span></div>';
    const output = sanitizeContent(input);
    expect(output).toBe('Hello alert("xss")World');
  });

  it('decodes common HTML entities', () => {
    const input = 'Voter &amp; Election &lt; Assistant &gt; &quot;AI&quot;';
    const output = sanitizeContent(input);
    expect(output).toBe('Voter & Election < Assistant > "AI"');
  });

  it('collapses multiple blank lines', () => {
    const input = 'Line 1\n\n\n\nLine 2';
    const output = sanitizeContent(input);
    expect(output).toBe('Line 1\n\nLine 2');
  });

  it('trims leading and trailing whitespace', () => {
    const input = '   Hello World   ';
    const output = sanitizeContent(input);
    expect(output).toBe('Hello World');
  });

  it('returns empty string for non-string inputs', () => {
    // @ts-ignore
    expect(sanitizeContent(null)).toBe('');
    // @ts-ignore
    expect(sanitizeContent(undefined)).toBe('');
    // @ts-ignore
    expect(sanitizeContent(123)).toBe('');
  });
});
