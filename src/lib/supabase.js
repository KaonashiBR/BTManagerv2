import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://etgglwwnvbtbovwxjork.supabase.co'
const supabaseAnonKey = 'sb_publishable_JrOmqwh5G2HYFqn96flaMQ_y6CiSrB0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)