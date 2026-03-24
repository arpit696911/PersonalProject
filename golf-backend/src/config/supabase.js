const { createClient } = require('@supabase/supabase-js');

// Configured securely in .env
const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder_key';

// Backend logic generally relies on the Service Role key to override RLS
// ensuring the API rules the application logic securely.
const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

module.exports = { supabaseAdmin };
