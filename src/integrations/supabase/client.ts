import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Configuration is read from Vite env vars so the project isn't tied to one
// Supabase instance. Copy .env.example to .env and drop in your own values.
// Note: the anon/publishable key is safe to expose in a client bundle — row
// level security is what protects your data, not this key.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? "https://rnxkknyghjfaetynbyaz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJueGtrbnlnaGpmYWV0eW5ieWF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDIxMjgwOTUsImV4cCI6MjA1NzcwNDA5NX0.6-3UnEMsC5wlkSHmsMuZ8DbXQ31wLhQMvX1Q4UbcH4A";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
