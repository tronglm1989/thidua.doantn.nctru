import { createClient } from '@supabase/supabase-js'; 
const supabaseUrl = 'https://vcfinllpesedpfmwxymh.supabase.co';
const supabaseAnonKey = 'sb_publishable_HoOTdZZZCy5IhWtG_TTIjQ_kJWpFdch';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);