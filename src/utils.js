// Persisted form state using localStorage
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'ai_audit_form_v2';

export function usePersistedState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const stored = localStorage.getItem(key || STORAGE_KEY);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key || STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore quota errors */ }
  }, [state, key]);

  return [state, setState];
}

// Generate unique share ID
export function generateShareId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// Rate limiter — simple localStorage-based
const RATE_LIMIT_KEY = 'ai_audit_rate';
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 min
const RATE_MAX = 5;

export function checkRateLimit() {
  try {
    const stored = localStorage.getItem(RATE_LIMIT_KEY);
    const data = stored ? JSON.parse(stored) : { count: 0, windowStart: Date.now() };
    const now = Date.now();
    if (now - data.windowStart > RATE_WINDOW_MS) {
      // Reset window
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify({ count: 1, windowStart: now }));
      return { allowed: true, remaining: RATE_MAX - 1 };
    }
    if (data.count >= RATE_MAX) {
      return { allowed: false, remaining: 0 };
    }
    data.count++;
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(data));
    return { allowed: true, remaining: RATE_MAX - data.count };
  } catch {
    return { allowed: true, remaining: RATE_MAX };
  }
}

// Format currency
export function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}
