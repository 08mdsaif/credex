// Supabase client — replace with real keys in .env
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// Save audit to Supabase
export async function saveAudit(auditData, shareId) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { data, error } = await supabase.from('audits').insert([{
    share_id: shareId,
    audit_data: auditData,
    total_monthly_savings: auditData.totalMonthlySavings,
    total_current_spend: auditData.totalCurrentSpend,
    created_at: new Date().toISOString(),
  }]);
  return { data, error };
}

// Fetch audit by share ID (strips PII)
export async function getAuditByShareId(shareId) {
  if (!supabase) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase
    .from('audits')
    .select('audit_data, total_monthly_savings, total_current_spend, created_at')
    .eq('share_id', shareId)
    .single();
  return { data, error };
}

// Save lead
export async function saveLead(lead, shareId) {
  if (!supabase) return { error: 'Supabase not configured' };
  const { data, error } = await supabase.from('leads').insert([{
    share_id: shareId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    team_size: lead.teamSize || null,
    created_at: new Date().toISOString(),
  }]);
  return { data, error };
}
