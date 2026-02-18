import {createClient} from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zgmiwypmrxeytkqezimo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_4411IS8KHXmyt4W422rYhw_j-q-MrT9';

// const SUPABASE_URL = 'https://jubpwowkvvpowkofrgoi.supabase.co';
//const SUPABASE_KEY = 'sb_publishable_UE3k9MPBZjuM9_p9iJxbAw_blznrAuo';


export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
