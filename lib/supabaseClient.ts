import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xhpewsremrrketpscgtp.supabase.co';
const supabaseKey = 'sb_publishable_HJIn0YOX2wf0iucwkW5VHg_VklJlZts';

export const supabase = createClient(supabaseUrl, supabaseKey);
