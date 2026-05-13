import { describe, it, expect, beforeEach } from 'vitest';
import { generateShareId, fmt } from './utils.js';

describe('generateShareId', () => {
  it('should return a non-empty string', () => {
    const id = generateShareId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('should generate unique IDs on successive calls', () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateShareId()));
    expect(ids.size).toBe(50);
  });
});

describe('fmt — currency formatter', () => {
  it('should format a number as USD currency', () => {
    const result = fmt(1234);
    expect(result).toBe('$1,234');
  });

  it('should format zero correctly', () => {
    expect(fmt(0)).toBe('$0');
  });

  it('should format large numbers with commas', () => {
    const result = fmt(100000);
    expect(result).toContain('100,000');
  });
});
