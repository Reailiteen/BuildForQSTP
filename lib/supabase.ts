import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";
import { clientEnv } from "@/lib/env";
import { supabaseService } from "@/lib/supabase.server";

export function supabaseBrowser() {
  return createClient<Database>(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export { supabaseService };
