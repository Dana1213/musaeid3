import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tuqqkbodoqucwsnfnojr.supabase.co';
const supabaseKey = 'sb_publishable_1XNAQex4crST_JlDruCkwQ_6eWzWC3i';

export const supabase = createClient(supabaseUrl, supabaseKey);
